import { page, html, esc } from "../_lib/layout.js";
import { sorted } from "../_lib/articles.js";
const fmt = d => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));
export async function onRequestGet() {
  const body = `<section class="page active"><div class="page-heading"><div><p class="eyebrow">LE FIL NBA</p><h1>Actualités NBA</h1><p class="section-subtitle">Analyses, retours sur les matchs et guides pour suivre la NBA depuis la France.</p></div></div>
<div class="news-grid">${sorted().map(a => `<a class="news-card" href="/actu/${esc(a.slug)}"><div class="news-copy"><small>${esc(a.cat)} · ${fmt(a.date)}</small><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p></div></a>`).join("")}</div></section>`;
  return html(page({ title: "Actualités NBA : analyses et guides", description: "Les actualités NBA de La Team Basket : analyses, retours sur les matchs et guides pour suivre la NBA depuis la France.", path: "/actu", body, active: "/" }), 200, "public, max-age=600");
}
