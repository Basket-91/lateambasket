// /joueurs — index des fiches joueurs (exemple pour l'instant)
import { page, html, esc, SAMPLE_MODE } from "../_lib/layout.js";
import { SAMPLES } from "../_lib/players.js";

export async function onRequestGet() {
  const body = `<section class="page active"><div class="page-heading"><div><p class="eyebrow">LES JOUEURS</p><h1>Fiches joueurs</h1><p class="section-subtitle">Moyennes de la saison, derniers matchs et profil de chaque joueur NBA.</p></div></div>
${SAMPLE_MODE ? '<div class="demo-notice"><span>EXEMPLE</span> Cette section est une maquette : les fiches seront alimentées automatiquement par les feuilles de match.</div>' : ""}
<div class="team-grid">${SAMPLES.map(p => `<a class="team-card" href="/joueur/${esc(p.slug)}"><div class="tm-top"><div class="team-monogram">${esc(p.abbr)}</div><div class="tm-id"><h3>${esc(p.name)}</h3><p>${esc(p.team)} · ${esc(p.pos)}</p></div></div><div class="team-record"><span>${p.avg.pts} pts · ${p.avg.reb} reb · ${p.avg.ast} pd</span><span class="muted">Voir →</span></div></a>`).join("")}</div></section>`;
  return html(page({ title: "Fiches joueurs NBA", description: "Les fiches des joueurs NBA : moyennes de la saison, derniers matchs et profil.", path: "/joueurs", body, robots: SAMPLE_MODE ? "noindex,follow" : "index,follow" }), 200);
}
