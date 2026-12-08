// /joueur/<slug> — fiche joueur (EXEMPLE pour l'instant ; passe SAMPLE_MODE à false dans _lib/layout.js quand les vraies données seront branchées)
import { page, html, esc, SAMPLE_MODE } from "../_lib/layout.js";
import { SAMPLES } from "../_lib/players.js";

const FLAG = '<span class="flag-fr" role="img" aria-label="France"></span>';

export async function onRequestGet({ params }) {
  // Les fiches d'exemple (données fictives) ne sont plus accessibles : les vraies fiches s'ouvrent depuis la page Joueurs.
  if (SAMPLE_MODE) return new Response(null, { status: 302, headers: { Location: "/joueurs", "Cache-Control": "no-store" } });
  const p = SAMPLES.find(x => x.slug === params.slug);
  if (!p) return html(page({ title: "Joueur introuvable", description: "Cette fiche joueur n'existe pas.", path: "/joueurs", robots: "noindex", body: '<section class="page active"><div class="panel"><p class="empty-state">Fiche introuvable. <a href="/joueurs" class="text-button">Voir les joueurs →</a></p></div></section>' }), 404, "no-store");
  const a = p.avg, stat = (v, l) => `<div class="pl-stat"><b>${v}</b><span>${l}</span></div>`;
  const body = `<section class="page active">
<nav class="crumbs" aria-label="Fil d'Ariane"><a href="/">Accueil</a> › <a href="/joueurs">Joueurs</a> › <span>${esc(p.name)}</span></nav>
${SAMPLE_MODE ? '<div class="demo-notice"><span>EXEMPLE</span> Fiche de démonstration : joueur et statistiques fictifs, pour valider la mise en page.</div>' : ""}
<div class="pl-head panel"><div class="team-monogram pl-num">#${esc(p.jersey)}</div><div><h1>${esc(p.name)} ${p.french ? FLAG : ""}</h1><p class="section-subtitle">${esc(p.team)} · ${esc(p.pos)} · ${esc(p.country)}</p><ul class="pl-bio"><li><span>Taille</span>${esc(p.height)}</li><li><span>Poids</span>${esc(p.weight)}</li><li><span>Âge</span>${p.age} ans</li><li><span>Matchs joués</span>${a.g}</li></ul></div></div>
<h2 class="pl-h2">Moyennes de la saison 2026-27</h2>
<div class="pl-stats">${stat(a.pts, "Points")}${stat(a.reb, "Rebonds")}${stat(a.ast, "Passes")}${stat(a.stl, "Interceptions")}${stat(a.blk, "Contres")}${stat(a.min, "Minutes")}${stat(a.fg, "Tirs")}${stat(a.tp, "3 points")}${stat(a.ft, "Lancers francs")}</div>
<h2 class="pl-h2">Derniers matchs</h2>
<div class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>Date</th><th>Adversaire</th><th>Résultat</th><th>Min</th><th>Pts</th><th>Reb</th><th>Pd</th></tr></thead><tbody>${p.log.map(([d, h, o, r, s, m, pt, rb, pd]) => `<tr><td>${esc(d)}</td><td>${h === "@" ? "@ " : "vs "}${esc(o)}</td><td class="${r === "V" ? "streak-win" : "streak-loss"}">${r} ${esc(s)}</td><td class="muted">${m}</td><td><b class="orange">${pt}</b></td><td>${rb}</td><td>${pd}</td></tr>`).join("")}</tbody></table></div></div>
<p class="broadcast-footnote">Les statistiques réelles seront calculées à partir des feuilles de match officielles.</p></section>`;
  const jsonld = SAMPLE_MODE ? "" : `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: p.name, jobTitle: "Joueur de basket-ball", nationality: p.country })}</script>`;
  return html(page({ title: `${p.name} : statistiques et derniers matchs`, description: `${p.name} (${p.team}) : moyennes de la saison, derniers matchs et profil.`, path: `/joueur/${p.slug}`, body, robots: SAMPLE_MODE ? "noindex,follow" : "index,follow", extraHead: jsonld }), 200);
}
