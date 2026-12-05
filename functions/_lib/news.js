// Agrégateur d'actualités NBA pour l'administration : ESPN (JSON), NBA.com (RSS), insiders (Google Actualités, sans clé).
// Traduction automatique en français (service gratuit sans clé), résultat mis en cache dans KV.
const UA = { "User-Agent": "Mozilla/5.0 (compatible; LaTeamBasket/1.0)" };
const TTL = 10 * 60 * 1000, MAX = 80;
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

const INS_RE = /charania|wojnarowski|marc stein|jake fischer|chris haynes|givony|windhorst|\bshams\b|\bwoj\b/i;
function bingLink(u) { try { const x = new URL(u).searchParams.get("url"); return x || u; } catch (e) { return u; } }
async function firstOk(urls, parse) { let err; for (const u of urls) { try { const r = await parse(await get(u)); if (r.length) return r; err = new Error("flux vide"); } catch (e) { err = e; } } throw err; }

async function fetchAll() {
  const errors = [], items = [];
  const ins = encodeURIComponent("(" + INSIDERS.map(n => '"' + n + '"').join(" OR ") + ") NBA");
  const rss = (src, kind) => async r => parseRss(await r.text(), src, kind);
  const jobs = [
    ["ESPN", async () => { try { return parseEspn(await (await get("https://site.api.espn.com/apis/site/v2/sports/basketball/nba/news?limit=100")).json()); } catch (e) { return firstOk(["https://www.espn.com/espn/rss/nba/news"], rss("ESPN", "espn")); } }],
    ["NBA.com", () => firstOk(["https://www.nba.com/news/rss.xml", "https://www.nba.com/rss/nba_rss.xml", "https://www.nba.com/feeds/news.rss"], rss("NBA.com", "nba")).catch(() => [])],
    ["Presse (CBS)", () => firstOk(["https://www.cbssports.com/rss/headlines/nba/"], rss("CBS Sports", "press"))],
    ["Presse (Yahoo)", () => firstOk(["https://sports.yahoo.com/nba/rss/"], rss("Yahoo Sports", "press"))],
    ["Insiders", () => firstOk([`https://news.google.com/rss/search?q=${ins}%20when:2d&hl=en-US&gl=US&ceid=US:en`], rss("Insider", "insider")).catch(() => firstOk([`https://www.bing.com/news/search?q=${ins}&format=rss&setmkt=en-US`], async r => { const x = await r.text(); return (x.match(/<item[\s>][\s\S]*?<\/item>/gi) || []).map(it => ({ t: Date.parse(tag(it, "pubDate")), src: "Insider · " + (tag(it, "News:Source") || "presse"), kind: "insider", title: tag(it, "title"), desc: tag(it, "description").slice(0, 300), url: bingLink(tag(it, "link")) })).filter(x => x.title && x.url && x.t); }))],
  ];
  await Promise.all(jobs.map(async ([n, f]) => { try { items.push(...await f()); } catch (e) { errors.push(n + " : " + (e.message || "erreur")); } }));
  // Les articles de la presse qui citent un insider sont rangés dans « Insiders »
  items.forEach(x => { if (x.kind !== "insider" && INS_RE.test(x.title + " " + x.desc)) { x.src = "Insider · " + x.src; x.kind = "insider"; } });
  return { items, errors };
}

// Traduction gratuite (sans clé) par blocs ; si un bloc revient incomplet, repli ligne par ligne (borné : limite de sous-requêtes)
async function gtx(text, method) {
  const prm = { client: "gtx", sl: "en", tl: "fr", dt: "t" };
  const r = method === "GET"
    ? await fetch("https://translate.googleapis.com/translate_a/single?" + new URLSearchParams({ ...prm, q: text }), { signal: AbortSignal.timeout(9000) })
    : await fetch("https://translate.googleapis.com/translate_a/single", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ ...prm, q: text }), signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error("traduction HTTP " + r.status);
  const j = await r.json();
  return ((j && j[0]) || []).map(p => p[0] || "").join("");
}
let lastTrErr = "";
async function translate(lines) {
  lastTrErr = ""; if (!lines.length) return [];
  const out = new Array(lines.length).fill(""), chunks = []; let cur = [], len = 0;
  lines.forEach((l, i) => { if (len + l.length > 3500 && cur.length) { chunks.push(cur); cur = []; len = 0; } cur.push(i); len += l.length + 1; });
  if (cur.length) chunks.push(cur);
  let singles = 0;
  for (const idx of chunks) {
    let done = false;
    try { const t = (await gtx(idx.map(i => lines[i]).join("\n"), "POST")).split("\n"); if (t.length === idx.length) { idx.forEach((i, k) => { out[i] = t[k].trim(); }); done = true; } else lastTrErr = "blocs incomplets"; } catch (e) { lastTrErr = e.message || "erreur"; }
    if (!done) for (const i of idx) { if (singles++ >= 25) break; try { out[i] = (await gtx(lines[i], "GET")).trim(); } catch (e) { lastTrErr = e.message || "erreur"; } }
  }
  if (!out.some(Boolean)) throw new Error("traduction indisponible (" + lastTrErr + ")");
  return out;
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

/* Texte complet d'un article ESPN (usage privé, pour la veille), traduit en français paragraphe par paragraphe */
const storyText = html => String(html || "").replace(/<(script|style|figure|aside|iframe)[\s\S]*?<\/\1>/gi, " ").replace(/<\/p>|<br\s*\/?>|<\/h\d>|<\/li>/gi, "¶¶").split("¶¶").map(x => dec(x)).filter(x => x && !/^-{3,}|^see ap.?s full|apnews\.com\/hub/i.test(x));
export async function getStory(env, url) {
  let u; try { u = new URL(url); } catch (e) { throw new Error("Adresse invalide"); }
  if (!/(^|\.)espn\.com$/.test(u.hostname)) throw new Error("Texte complet disponible uniquement pour les articles ESPN");
  const gid = u.searchParams.get("gameId"), id = (u.pathname.match(/\/id\/(\d+)/) || [])[1];
  let html = "";
  if (gid) { const j = await (await get(`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=${gid}`)).json(); html = (j.article && (j.article.story || j.article.description)) || ""; }
  else if (id) { const j = await (await get(`https://content.core.api.espn.com/v1/sports/news/${id}`)).json(); const h = (j.headlines && j.headlines[0]) || {}; html = h.story || h.description || ""; }
  let en = storyText(html);
  if (!en.length) throw new Error("Texte complet introuvable pour cet article");
  en[0] = en[0].replace(/^[A-ZÀ-Ý .'-]{3,40}\s*(--|—|–)\s*(—|–|--)?\s*/, "").trim(); // retire « DALLAS -- — »
  en = en.slice(0, 40);
  let fr = [], trErr = "";
  try { fr = await translate(en.map(x => x.slice(0, 1500))); } catch (e) { trErr = e.message || "traduction indisponible"; }
  return { en, fr, trErr };
}
