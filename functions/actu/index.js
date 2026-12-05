import { page, html, esc } from "../_lib/layout.js";
import { listArticles } from "../_lib/store.js";
const PER = 12;
const fmt = d => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));
export async function onRequestGet({ request, env }) {
  const all = await listArticles(env), pages = Math.max(1, Math.ceil(all.length / PER));
  const n = Math.min(pages, Math.max(1, parseInt(new URL(request.url).searchParams.get("page")) || 1));
  const list = all.slice((n - 1) * PER, n * PER), href = p => (p > 1 ? `/actu?page=${p}` : "/actu");
  const nav = pages > 1 ? `<nav class="pager" aria-label="Pagination">${n > 1 ? `<a href="${href(n - 1)}" rel="prev">← Plus récents</a>` : "<span></span>"}<span>Page ${n} / ${pages}</span>${n < pages ? `<a href="${href(n + 1)}" rel="next">Plus anciens →</a>` : "<span></span>"}</nav>` : "";
  const body = `<section class="page active"><div class="page-heading"><div><p class="eyebrow">LE FIL NBA</p><h1>Actualités NBA</h1><p class="section-subtitle">Analyses, retours sur les matchs et guides pour suivre la NBA depuis la France.</p></div></div>
<div class="news-grid news-list">${list.map(a => `<a class="news-card" href="/actu/${esc(a.slug)}">${a.img ? `<div class="news-art has-img" style="background-image:url('${esc(a.img)}');background-position:${esc(a.imgPos || '50% 25%')}"></div>` : ""}<div class="news-copy"><small>${esc(a.cat)} · ${fmt(a.date)}</small><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p></div></a>`).join("") || '<p class="empty-state">Aucun article pour le moment.</p>'}</div>${nav}</section>`;
  const extraHead = (n > 1 ? `<link rel="prev" href="https://lateambasket.com${href(n - 1)}">` : "") + (n < pages ? `<link rel="next" href="https://lateambasket.com${href(n + 1)}">` : "");
  return html(page({ title: "Actualités NBA : analyses et guides" + (n > 1 ? ` (page ${n})` : ""), description: "Les actualités NBA de La Team Basket : analyses, retours sur les matchs et guides pour suivre la NBA depuis la France.", path: href(n), body, active: "/", extraHead }), 200, "public, max-age=120");
}
