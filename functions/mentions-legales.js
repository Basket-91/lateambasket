import { page, html, esc, SITE } from "./_lib/layout.js";
export async function onRequestGet() {
  const body = `<section class="page active legal"><div class="page-heading"><div><p class="eyebrow">INFORMATIONS LÉGALES</p><h1>Mentions légales</h1><p class="section-subtitle">Dernière mise à jour : ${SITE.updated}</p></div></div><div class="panel legal-text">
<h2>Éditeur du site</h2><p>Le site <strong>${SITE.name}</strong> (${esc(SITE.domain)}) est édité par : <strong>${esc(SITE.editor)}</strong>.<br>Adresse : ${esc(SITE.editorAddress)}<br>Contact : <a href="/contact">page de contact</a> · ${esc(SITE.email)}<br>Directeur de la publication : ${esc(SITE.editor)}</p>
<h2>Hébergement</h2><p>Le site est hébergé par <strong>Cloudflare, Inc.</strong>, 101 Townsend St, San Francisco, CA 94107, États-Unis (cloudflare.com). Le nom de domaine est enregistré auprès d'<strong>OVH SAS</strong>, 2 rue Kellermann, 59100 Roubaix, France.</p>
<h2>Propriété intellectuelle</h2><p>Les textes, mises en page, logos et éléments graphiques de ${SITE.name} sont protégés. Toute reproduction sans autorisation est interdite. Les noms d'équipes, de joueurs, logos et marques de la NBA et de ses franchises appartiennent à leurs détenteurs respectifs et ne sont cités que dans un cadre informatif et éditorial.</p>
<h2>Non-affiliation</h2><p>${SITE.name} est un média indépendant. Il n'est ni affilié, ni associé, ni autorisé, ni approuvé par la National Basketball Association (NBA), ses franchises ou ses joueurs.</p>
<h2>Données sportives</h2><p>Les scores, calendriers, classements et statistiques sont fournis par des services tiers (BallDontLie, Highlightly) et peuvent comporter des retards ou des erreurs. Les programmes TV sont donnés à titre indicatif.</p>
<h2>Responsabilité</h2><p>L'éditeur s'efforce de publier des informations exactes mais ne peut garantir l'absence d'erreur. Les liens externes n'engagent pas sa responsabilité.</p>
<h2>Données personnelles</h2><p>Voir notre <a href="/confidentialite">politique de confidentialité</a> et notre <a href="/cookies">politique de cookies</a>.</p></div></section>`;
  return html(page({ title: "Mentions légales", description: "Mentions légales du site La Team Basket : éditeur, hébergeur, propriété intellectuelle.", path: "/mentions-legales", body }));
}
