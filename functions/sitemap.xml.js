import { listArticles } from "./_lib/store.js";
const D = "https://lateambasket.com";
const STATIC = ["/", "/calendrier", "/equipes", "/joueurs", "/statistiques", "/classement", "/playoffs", "/nba-cup", "/programme-tv", "/actu", "/contact", "/mentions-legales", "/confidentialite", "/cookies"];
export const onRequestGet = async ({ env }) => { const list = await listArticles(env); return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${STATIC.map(u => `<url><loc>${D}${u}</loc></url>`).join("\n")}\n${list.map(a => `<url><loc>${D}/actu/${a.slug}</loc><lastmod>${a.date}</lastmod></url>`).join("\n")}\n</urlset>\n`, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } }); };
