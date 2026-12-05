// API d'administration des articles (protégée par le mot de passe ADMIN_PASSWORD, variable Cloudflare)
import { md, readMinutes } from "../_lib/md.js";
import { getNews, getStory } from "../_lib/news.js";
import { searchImages, cleanImg } from "../_lib/images.js";
import { getStats } from "../_lib/hits.js";
import { listArticles, getArticle, saveArticle, deleteArticle, kvArticleSlugs } from "../_lib/store.js";
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const eq = (a, b) => { let r = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) r |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return r === 0; };
const slugify = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);

export async function onRequestPost({ request, env }) {
  if (!env.STATS) return J({ error: "Espace KV STATS non lié" }, 503);
  if (!env.ADMIN_PASSWORD) return J({ error: "Variable ADMIN_PASSWORD non définie dans Cloudflare" }, 503);
  // Anti force brute : 10 échecs par jour et par adresse IP (l'adresse n'est jamais enregistrée en clair : empreinte salée, conservée 2 jours)
  const ipRaw = request.headers.get("cf-connecting-ip") || "?", hb = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ipRaw + "|" + env.ADMIN_PASSWORD));
  const fk = "adminfail:" + new Date().toISOString().slice(0, 10) + ":" + [...new Uint8Array(hb)].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");
  const fails = Number(await env.STATS.get(fk)) || 0;
  if (fails >= 10) return J({ error: "Trop de tentatives depuis cette connexion. Réessaie demain." }, 429);
  if (!eq(request.headers.get("x-admin-password") || "", env.ADMIN_PASSWORD)) { await env.STATS.put(fk, String(fails + 1), { expirationTtl: 172800 }); return J({ error: "Mot de passe incorrect" }, 401); }
  let b; try { b = await request.json(); } catch (e) { return J({ error: "Requête invalide" }, 400); }

  if (b.action === "story") { try { return J(await getStory(env, String(b.url || ""))); } catch (e) { return J({ error: e.message || "Erreur" }, 502); } }
  if (b.action === "images") { try { return J(await searchImages(env, b.q)); } catch (e) { return J({ items: [], errors: [e.message] }); } }
  if (b.action === "export") { const slugs = await kvArticleSlugs(env), off = Math.max(0, +b.offset || 0), part = slugs.slice(off, off + 20); const items = (await Promise.all(part.map(sl => env.STATS.get("art:" + sl, "json")))).filter(Boolean); return J({ items, more: off + 20 < slugs.length, next: off + 20, total: slugs.length }); }
  if (b.action === "csp") { let l = []; try { l = (await env.STATS.get("csp:reports", "json")) || []; } catch (e) {} if (b.clear) { await env.STATS.delete("csp:reports"); l = []; } return J({ reports: l }); }
  if (b.action === "stats") return J(await getStats(env));
  if (b.action === "news") return J(await getNews(env, !!b.force));
  if (b.action === "list") return J({ articles: await listArticles(env, true), v: 76 });
  if (b.action === "get") { const a = await getArticle(env, String(b.slug || "")); return a ? J({ article: a }) : J({ error: "Introuvable" }, 404); }
  if (b.action === "preview") return J({ html: md(String(b.body || "")) });
  if (b.action === "delete") { const s = String(b.slug || ""); if (!s) return J({ error: "slug manquant" }, 400); await deleteArticle(env, s); return J({ ok: true }); }
  if (b.action === "save") {
    const a = b.article || {}, title = String(a.title || "").trim(), body = String(a.body || "").trim();
    if (!title || !body) return J({ error: "Titre et texte obligatoires" }, 400);
    const slug = slugify(a.slug || title); if (!slug) return J({ error: "Adresse invalide" }, 400);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(a.date) ? a.date : new Date().toISOString().slice(0, 10);
    const sources = String(a.sourcesText || "").split("\n").map(l => l.split("|").map(x => x.trim())).filter(p => p[0] && /^https?:\/\//.test(p[1] || "")).map(p => [p[0], p[1]]);
    const gi = a.game && Number.isInteger(+a.game.id) && /^\d{4}-\d{2}-\d{2}$/.test(a.game.date || "") ? { id: +a.game.id, date: a.game.date, label: String(a.game.label || "").slice(0, 90) } : null;
    const rec = { slug, title: title.slice(0, 160), cat: String(a.cat || "ACTU").toUpperCase().slice(0, 24), date, desc: String(a.desc || "").trim().slice(0, 300), body, sources, game: gi, img: cleanImg(a.img), pub: a.pub !== false, read: readMinutes(body), updated: new Date().toISOString().slice(0, 10) };
    await saveArticle(env, rec);
    return J({ ok: true, slug, img: !!rec.img });
  }
  return J({ error: "Action inconnue" }, 400);
}
