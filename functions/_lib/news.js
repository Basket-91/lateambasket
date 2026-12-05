// Agrégateur d'actualités NBA pour l'administration : ESPN (JSON), NBA.com (RSS), insiders (Google Actualités, sans clé).
// Traduction automatique en français (service gratuit sans clé), résultat mis en cache dans KV.
const UA = { "User-Agent": "Mozilla/5.0 (compatible; LaTeamBasket/1.0)" };
const TTL = 10 * 60 * 1000, MAX = 40;
const INSIDERS = ["Shams Charania", "Adrian Wojnarowski", "Marc Stein", "Jake Fischer", "Chris Haynes", "Jonathan Givony", "Brian Windhorst"];

const dec = s => String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, " ").trim();
const tag = (x, t) => { const m = x.match(new RegExp("<" + t + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + t + ">", "i")); return m ? dec(m[1]) : ""; };
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
async function get(url) { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(7000), cf: { cacheTtl: 120 } }); if (!r.ok) throw new Error("HTTP " + r.status); return r; }

export function parseEspn(j) {
  return ((j && j.articles) || []).map(a => ({ t: Date.parse(a.published || a.lastModified || ""), src: "ESPN", kind: "espn", title: dec(a.headline), desc: dec(a.description), url: (a.links && a.links.web && a.links.web.href) || (a.links && a.links.mobile && a.links.mobile.href) || "" })).filter(x => x.title && x.url && x.t);
}
export function parseRss(xml, src, kind) {
  return (String(xml).match(/<item[\s>][\s\S]*?<\/item>/gi) || []).map(it => {
    let title = tag(it, "title"), out = tag(it, "source"), s = src;
    if (kind === "insider") { if (out && title.endsWith(" - " + out)) title = title.slice(0, -(out.length + 3)); s = "Insider · " + (out || "presse"); }
    return { t: Date.parse(tag(it, "pubDate") || tag(it, "dc:date")), src: s, kind, title, desc: kind === "insider" ? "" : tag(it, "description").slice(0, 300), url: tag(it, "link") };
  }).filter(x => x.title && x.url && x.t);
}

async function fetchAll() {
  const errors = [], items = [];
  const jobs = [
    ["ESPN", async () => parseEspn(await (await get("https://site.api.espn.com/apis/site/v2/sports/basketball/nba/news?limit=40")).json())],
    ["NBA.com", async () => parseRss(await (await get("https://www.nba.com/rss/nba_rss.xml")).text(), "NBA.com", "nba")],
    ["Insiders", async () => {
      const q = encodeURIComponent("(" + INSIDERS.map(n => '"' + n + '"').join(" OR ") + ") NBA when:2d");
      return parseRss(await (await get(`https://news.google.com/rss/search?q=${q}&hl=en-US&gl=US&ceid=US:en`)).text(), "Insider", "insider");
    }],
  ];
  await Promise.all(jobs.map(async ([n, f]) => { try { items.push(...await f()); } catch (e) { errors.push(n + " : " + (e.message || "erreur")); } }));
  return { items, errors };
}

// Traduction : un seul appel pour tous les titres, un pour les descriptions (limite de sous-requêtes Cloudflare)
async function translate(lines) {
  if (!lines.length) return [];
  const body = new URLSearchParams({ client: "gtx", sl: "en", tl: "fr", dt: "t", q: lines.join("\n") });
  const r = await fetch("https://translate.googleapis.com/translate_a/single", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body, signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error("traduction HTTP " + r.status);
  const j = await r.json();
  const out = ((j && j[0]) || []).map(p => p[0] || "").join("").split("\n");
  if (out.length !== lines.length) throw new Error("traduction incomplète");
  return out.map(x => x.trim());
}

export async function getNews(env, force) {
  const kv = env.STATS, KEY = "news:feed";
  let prev = null; try { const c = kv && await kv.get(KEY); prev = c ? JSON.parse(c) : null; } catch (e) {}
  if (prev && !force && Date.now() - prev.t < TTL) return prev;
  const { items, errors } = await fetchAll();
  const seen = new Set(), old = new Map((prev ? prev.items : []).map(x => [x.url, x]));
  const merged = items.sort((a, b) => b.t - a.t).filter(x => { const k = norm(x.title).slice(0, 70); if (seen.has(k)) return false; seen.add(k); return x.t <= Date.now() + 36e5; }).slice(0, MAX);
  merged.forEach(x => { const o = old.get(x.url); if (o && o.fr) { x.fr = o.fr; x.frDesc = o.frDesc; } });
  const todo = merged.filter(x => !x.fr);
  if (todo.length) {
    try {
      const t = await translate(todo.map(x => x.title.replace(/\n/g, " ")));
      todo.forEach((x, i) => { x.fr = t[i] || x.title; });
      const withDesc = todo.filter(x => x.desc);
      if (withDesc.length) { try { const d = await translate(withDesc.map(x => x.desc.replace(/\n/g, " ").slice(0, 220))); withDesc.forEach((x, i) => { x.frDesc = d[i] || ""; }); } catch (e) {} }
    } catch (e) { errors.push("Traduction indisponible : " + (e.message || "")); }
  }
  merged.forEach(x => { if (!x.fr) x.fr = ""; });
  const out = { t: Date.now(), items: merged, errors };
  if (merged.length && kv) { try { await kv.put(KEY, JSON.stringify(out), { expirationTtl: 7200 }); } catch (e) {} }
  else if (prev && !merged.length) return { ...prev, errors: errors.concat(["Sources injoignables : dernière version conservée"]) };
  return out;
}
