import { page, html, esc } from "../_lib/layout.js";
import { listArticles } from "../_lib/store.js";
const PER = 12;
const fmt = d => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));
export async function onRequestGet({ request, env }) {
  const sp = new URL(request.url).searchParams, q = (sp.get("q") || "").trim().slice(0, 80);
  const fold = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const terms = fold(q).split(/\s+/).filter(Boolean);
  const every = await listArticles(env);
  const all = terms.length ? every.filter(a => { const h = fold([a.title, a.desc, a.cat].join(" ")); return terms.every(t => h.includes(t)); }) : every;
  const pages = Math.max(1, Math.ceil(all.length / PER));
  const n = Math.min(pages, Math.max(1, parseInt(sp.get("page")) || 1));
  const list = all.slice((n - 1) * PER, n * PER), qs = q ? "q=" + encodeURIComponent(q) : "";
  const href = p => "/actu" + (p > 1 || qs ? "?" + [qs, p > 1 ? "page=" + p : ""].filter(Boolean).join("&") : "");
  const search = `<form class="news-search" action="/actu" method="get" role="search"><svg class="ns-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" name="q" value="${esc(q)}" placeholder="Joueur, équipe, sujet…" aria-label="Rechercher un article" maxlength="80">${q ? '<a href="/actu" class="news-search-clear" aria-label="Effacer la recherche" title="Effacer">×</a>' : ""}<button type="submit">Rechercher</button></form>${q ? `<p class="news-search-info">${all.length} résultat${all.length > 1 ? "s" : ""} pour « ${esc(q)} »</p>` : ""}`;
  const nav = pages > 1 ? `<nav class="pager" aria-label="Pagination">${n > 1 ? `<a href="${href(n - 1)}" rel="prev">← Plus récents</a>` : "<span></span>"}<span>Page ${n} / ${pages}</span>${n < pages ? `<a href="${href(n + 1)}" rel="next">Plus anciens →</a>` : "<span></span>"}</nav>` : "";
  const body = `<section class="page active"><div class="page-heading"><div><p class="eyebrow">LE FIL NBA</p><h1>Actualités NBA</h1><p class="section-subtitle">Analyses, retours sur les matchs et guides pour suivre la NBA depuis la France.</p></div></div>
${search}
<div class="news-grid news-list">${list.map(a => `<a class="news-card" href="/actu/${esc(a.slug)}">${a.img ? `<div class="news-art has-img" style="background-image:url('${esc(a.img)}');background-position:${esc(a.imgPos || '50% 25%')}"></div>` : ""}<div class="news-copy"><small>${esc(a.cat)} · ${fmt(a.date)}</small><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p></div></a>`).join("") || (q ? '<p class="empty-state">Aucun article ne correspond à cette recherche. Essaie un autre mot-clé.</p>' : '<p class="empty-state">Aucun article pour le moment.</p>')}</div>${nav}</section>`;
  const extraHead = (q ? '<meta name="robots" content="noindex,follow">' : "") + (n > 1 ? `<link rel="prev" href="https://lateambasket.com${href(n - 1)}">` : "") + (n < pages ? `<link rel="next" href="https://lateambasket.com${href(n + 1)}">` : "");
  return html(page({ title: "Actualités NBA : analyses et guides" + (n > 1 ? ` (page ${n})` : ""), description: "Les actualités NBA de La Team Basket : analyses, retours sur les matchs et guides pour suivre la NBA depuis la France.", path: q ? "/actu" : href(n), body, active: "/", extraHead }), 200, "public, max-age=120");
}
