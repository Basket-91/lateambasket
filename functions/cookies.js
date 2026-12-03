import { page, html, SITE } from "./_lib/layout.js";
export async function onRequestGet() {
  const body = `<section class="page active legal"><div class="page-heading"><div><p class="eyebrow">COOKIES</p><h1>Politique de cookies</h1><p class="section-subtitle">Dernière mise à jour : ${SITE.updated}</p></div></div><div class="panel legal-text">
<p>Un cookie (ou traceur) est un petit fichier enregistré sur votre appareil.${SITE.ads ? ' Vous pouvez à tout moment modifier votre choix : <button type="button" class="link-button" data-cookie-settings>Gérer mes cookies</button>.' : " Ce site n'utilise actuellement aucun cookie publicitaire ni de mesure d'audience : seules des préférences d'affichage sont mémorisées sur votre appareil."}</p>
<div class="table-wrap"><table><thead><tr><th>Catégorie</th><th>Finalité</th><th>Consentement</th></tr></thead><tbody>
<tr><td><b>Nécessaires</b><br><span class="muted">ltb-theme, ltb-consent</span></td><td>Mémoriser votre thème et votre choix de cookies (stockage local du navigateur).</td><td>Non requis</td></tr>
${SITE.ads ? `<tr><td><b>Publicité</b><br><span class="muted">Google AdSense</span></td><td>Afficher et mesurer des annonces, éventuellement personnalisées selon votre navigation.</td><td>Requis — désactivé par défaut</td></tr>` : ""}</tbody></table></div>
<p>${SITE.ads ? "Refuser les cookies publicitaires n'empêche pas d'utiliser le site. Votre choix est conservé 6 mois. " : ""}Vous pouvez aussi supprimer les cookies depuis les réglages de votre navigateur.</p>
<p>Plus d'informations : <a href="/confidentialite">politique de confidentialité</a> · <a href="https://www.cnil.fr/fr/cookies-et-autres-traceurs" rel="noopener">CNIL</a>.</p></div></section>`;
  return html(page({ title: "Politique de cookies", description: "Les cookies utilisés par La Team Basket et comment gérer vos choix.", path: "/cookies", body }));
}
