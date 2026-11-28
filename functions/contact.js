import { page, html, esc, SITE } from "./_lib/layout.js";
export async function onRequestGet() {
  const body = `<section class="page active legal"><div class="page-heading"><div><p class="eyebrow">NOUS ÉCRIRE</p><h1>Contact</h1><p class="section-subtitle">Une question, une erreur dans un score, une demande RGPD ou un partenariat ?</p></div></div><div class="panel legal-text">
<p>Écris-nous à <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>. Nous répondons en général sous quelques jours.</p>
<p>Pour signaler une erreur, indique la page concernée et ce que tu as constaté. Pour exercer tes droits sur tes données, précise l'objet « RGPD ».</p>
<p><a class="primary-button" href="mailto:${esc(SITE.email)}">Envoyer un e-mail</a></p></div></section>`;
  return html(page({ title: "Contact", description: "Contacter La Team Basket : questions, corrections, demandes RGPD, partenariats.", path: "/contact", body }));
}
