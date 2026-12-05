// Recherche d'images libres de droits : Wikimedia Commons + Openverse (sans clé) + Pexels (optionnel, clé PEXELS_KEY)
const UA = { "User-Agent": "LaTeamBasket/1.0 (https://lateambasket.com)" };
const strip = s => String(s || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
const to = (p, ms = 8000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("délai dépassé")), ms))]);

async function commons(q) {
  const u = new URL("https://commons.wikimedia.org/w/api.php");
  const p = { action: "query", format: "json", generator: "search", gsrnamespace: "6", gsrsearch: q + " filetype:bitmap", gsrlimit: "20", prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "1280" };
  for (const k in p) u.searchParams.set(k, p[k]);
  const r = await to(fetch(u, { headers: UA })); if (!r.ok) throw new Error("Commons HTTP " + r.status);
  const pages = Object.values(((await r.json()).query || {}).pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  const out = [];
  for (const pg of pages) {
    const i = (pg.imageinfo || [])[0]; if (!i || !/^image\/(jpeg|png)$/.test(i.mime || "") || (i.width || 0) < 800) continue;
    const m = i.extmetadata || {}, lic = strip(m.LicenseShortName && m.LicenseShortName.value);
    if (!/^(CC BY(-SA)? |CC0|Public domain|PD)/i.test(lic) || /NC|ND/.test(lic)) continue;   // uniquement les licences autorisant l'usage commercial
    out.push({ src: "Wikimedia Commons", url: i.thumburl || i.url, thumb: (i.thumburl || i.url).replace(/\/\d+px-/, "/330px-"), credit: strip(m.Artist && m.Artist.value).slice(0, 80) || "Auteur inconnu", lic, link: i.descriptionurl, alt: strip(m.ImageDescription && m.ImageDescription.value).slice(0, 120) });
    if (out.length >= 6) break;
  }
  return out;
}
async function openverse(q) {
  const u = new URL("https://api.openverse.org/v1/images/");
  for (const [k, v] of Object.entries({ q, license_type: "commercial", page_size: "12", mature: "false", extension: "jpg" })) u.searchParams.set(k, v);
  const r = await to(fetch(u, { headers: UA })); if (!r.ok) throw new Error("Openverse HTTP " + r.status);
  return ((await r.json()).results || []).filter(x => /^https:\/\/api\.openverse\.org\//.test(x.thumbnail || "") && (x.width || 800) >= 600).slice(0, 6).map(x => ({ src: "Openverse", url: x.thumbnail, thumb: x.thumbnail, credit: strip(x.creator).slice(0, 80) || "Auteur inconnu", lic: ("CC " + String(x.license || "").toUpperCase() + " " + (x.license_version || "")).trim().replace(/^CC CC0/, "CC0").replace(/^CC PDM/, "Domaine public"), link: x.foreign_landing_url || x.detail_url, alt: strip(x.title).slice(0, 120) }));
}
async function pexels(q, key) {
  const u = new URL("https://api.pexels.com/v1/search"); u.searchParams.set("query", q); u.searchParams.set("per_page", "6"); u.searchParams.set("orientation", "landscape");
  const r = await to(fetch(u, { headers: { Authorization: key, ...UA } })); if (!r.ok) throw new Error("Pexels HTTP " + r.status);
  return ((await r.json()).photos || []).map(p => ({ src: "Pexels", url: p.src.large2x || p.src.large, thumb: p.src.medium, credit: p.photographer, lic: "Licence Pexels", link: p.url, alt: strip(p.alt).slice(0, 120) }));
}
export async function searchImages(env, q) {
  q = String(q || "").trim().slice(0, 120); if (!q) return { items: [], errors: [] };
  const errors = [], jobs = [commons(q).catch(e => { errors.push("Wikimedia Commons : " + e.message); return []; })];
  jobs.push(openverse(q).catch(e => { if (!/429/.test(e.message)) errors.push("Openverse : " + e.message); return []; }));   // 429 : quota anonyme atteint, on l'ignore
  if (env.PEXELS_KEY) jobs.push((async () => { try { let r = await pexels(q, env.PEXELS_KEY); if (r.length < 3) r = r.concat(await pexels("basketball", env.PEXELS_KEY)); return r.slice(0, 6); } catch (e) { errors.push("Pexels : " + e.message); return []; } })());
  const res = await Promise.all(jobs);
  const seen = new Set();
  return { items: res.flat().filter(i => !seen.has(i.url) && seen.add(i.url)), errors };
}
const pos = p => p && isFinite(p.x) && isFinite(p.y) ? { x: Math.max(0, Math.min(100, Math.round(+p.x))), y: Math.max(0, Math.min(100, Math.round(+p.y))) } : { x: 50, y: 25 };
export const cleanImg = i => i && /^https:\/\/((?:upload|thumb)\.wikimedia\.org|images\.pexels\.com|api\.openverse\.org)\//.test(i.url || "") ? { url: i.url, thumb: /^https:\/\//.test(i.thumb || "") ? i.thumb : i.url, credit: String(i.credit || "").slice(0, 80), lic: String(i.lic || "").slice(0, 40), link: /^https:\/\//.test(i.link || "") ? i.link : "", src: String(i.src || "").slice(0, 30), alt: String(i.alt || "").slice(0, 160), pos: pos(i.pos) } : null;
