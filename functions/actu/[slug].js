import { page, html, esc, SITE } from "../_lib/layout.js";
import { md } from "../_lib/md.js";
import { getArticle, listArticles } from "../_lib/store.js";
const fmt = d => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));
export async function onRequestGet({ params, env }) {
  const a = await getArticle(env, params.slug);
  if (!a) return html(page({ title: "Article introuvable", description: "Cet article n'existe pas.", path: "/actu", robots: "noindex", body: '<section class="page active"><div class="panel"><p class="empty-state">Article introuvable. <a href="/actu" class="text-button">Toutes les actus →</a></p></div></section>' }), 404, "no-store");
  const more = (await listArticles(env)).filter(x => x.slug !== a.slug).slice(0, 3);
  const draft = a.pub === false, im = a.img && /^https:\/\//.test(a.img.url || "") ? a.img : null;
  const gm = a.game && Number.isInteger(+a.game.id) && /^\d{4}-\d{2}-\d{2}$/.test(a.game.date || "") ? { id: +a.game.id, date: a.game.date, label: a.game.label || "" } : null;
  const ld = { "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title, description: a.desc, datePublished: a.date, dateModified: a.updated || a.date, inLanguage: "fr-FR", mainEntityOfPage: SITE.domain + "/actu/" + a.slug, author: { "@type": "Organization", name: SITE.name }, publisher: { "@type": "Organization", name: SITE.name } };
  const src = (a.sources || []).filter(s => /^https?:\/\//.test(s[1]));
  const body = `<article class="page active article">
<nav class="crumbs" aria-label="Fil d'Ariane"><a href="/">Accueil</a> › <a href="/actu">Actualités</a> › <span>${esc(a.cat)}</span></nav>
${draft ? '<div class="demo-notice"><span>BROUILLON</span> Cet article n\'est pas publié.</div>' : ""}
<p class="eyebrow">${esc(a.cat)} · ${fmt(a.date)} · ${a.read || 1} min de lecture</p><h1>${esc(a.title)}</h1><p class="section-subtitle">${esc(a.desc)}</p>
${im ? `<figure class="art-img"><img style="object-position:${im.pos ? im.pos.x + "% " + im.pos.y + "%" : "50% 25%"}" src="${esc(im.url)}" alt="${esc(im.alt || a.title)}" width="1200" height="675" fetchpriority="high"><figcaption>Photo : ${im.link ? `<a href="${esc(im.link)}" rel="noopener nofollow" target="_blank">${esc(im.credit)}</a>` : esc(im.credit)} · ${esc(im.src)}${im.src !== "Pexels" && im.lic ? " · " + esc(im.lic) : ""}</figcaption></figure>` : ""}
<div class="panel article-body">${md(a.body)}${src.length ? `<h2>Sources</h2><ul class="article-sources">${src.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener nofollow" target="_blank">${esc(t)}</a></li>`).join("")}</ul>` : ""}</div>
${gm ? `<section class="panel article-box" id="article-box" data-game="${gm.id}" data-date="${esc(gm.date)}"><h2>Statistiques du match${gm.label ? " : " + esc(gm.label) : ""}</h2><div class="ab-body"></div><p class="modal-note">Chargement des statistiques…</p></section>` : ""}
<h2 class="pl-h2">À lire aussi</h2><div class="news-grid">${more.map(x => `<a class="news-card" href="/actu/${esc(x.slug)}"><div class="news-copy"><small>${esc(x.cat)}</small><h3>${esc(x.title)}</h3></div></a>`).join("")}</div></article>`;
  return html(page({ title: a.title, description: a.desc, path: "/actu/" + a.slug, body, active: "/", robots: draft ? "noindex" : undefined, extraHead: (im ? `<meta property="og:image" content="${esc(im.url)}">` : "") + (draft ? "" : `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`) }), 200, "public, max-age=120");
}
