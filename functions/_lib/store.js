// Accès aux articles : articles de départ (articles.js) + articles gérés dans /admin (KV "STATS", clés art:*)
import { ARTICLES } from "./articles.js";
const cardImg = a => a.img && a.img.url ? (/(?:upload|thumb)\.wikimedia\.org/.test(a.img.url) ? a.img.url.replace(/\/\d+px-/, "/500px-") : a.img.url) : "";
const meta = a => ({ img: cardImg(a), imgPos: a.img && a.img.pos ? a.img.pos.x + "% " + a.img.pos.y + "%" : "", slug: a.slug, cat: a.cat, date: a.date, title: a.title, desc: a.desc, read: a.read, pub: a.pub !== false, del: !!a.del, ts: a.created || 0 });

async function kvIndex(env) { try { return (env.STATS && await env.STATS.get("art:index", "json")) || []; } catch (e) { return []; } }

// Liste (métadonnées) triée du plus récent au plus ancien. drafts=true : inclut brouillons (admin)
export async function listArticles(env, drafts = false) {
  const map = new Map(ARTICLES.map(a => [a.slug, meta(a)]));
  for (const m of await kvIndex(env)) map.set(m.slug, { ...m, ts: m.ts || 1e13 }); // articles de l'admin sans horodatage : placés avant les articles de départ
  return [...map.values()].filter(m => !m.del && (drafts || m.pub)).sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0) || a.slug.localeCompare(b.slug));
}

export async function getArticle(env, slug) {
  let rec = null;
  try { rec = env.STATS && await env.STATS.get("art:" + slug, "json"); } catch (e) {}
  if (rec) return rec.del ? null : rec;
  const seed = ARTICLES.find(a => a.slug === slug);
  return seed ? { ...seed, pub: true } : null;
}

export async function saveArticle(env, a) {
  const kv = env.STATS, old = await kv.get("art:" + a.slug, "json");
  a.created = (old && old.created) || a.created || Date.now(); // pour classer les articles du même jour : le plus récent d'abord
  await kv.put("art:" + a.slug, JSON.stringify(a));
  const idx = await kvIndex(env);
  const next = idx.filter(m => m.slug !== a.slug); next.push(meta(a));
  await kv.put("art:index", JSON.stringify(next));
}
export async function deleteArticle(env, slug) {
  const kv = env.STATS, tomb = { slug, del: true, date: "1970-01-01", cat: "", title: "", desc: "", pub: false };
  await kv.put("art:" + slug, JSON.stringify(tomb));
  const idx = (await kvIndex(env)).filter(m => m.slug !== slug); idx.push(meta(tomb));
  await kv.put("art:index", JSON.stringify(idx));
}

// Sauvegarde : liste des articles enregistrés dans la base (hors articles de départ du code)
export async function kvArticleSlugs(env) { return (await kvIndex(env)).filter(m => !m.del).map(m => m.slug); }
