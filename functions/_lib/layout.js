// Gabarit commun des pages rendues côté serveur (programme TV, fiches joueurs, pages légales).
// ⚠️ Les infos de l'éditeur ci-dessous sont à compléter (obligation légale LCEN pour un site public).
export const SITE = {
  name: "La Team Basket",
  domain: "https://lateambasket.com",
  email: "contact@lateambasket.com",           // À VÉRIFIER : crée cette adresse chez OVH (ou remplace-la)
  editor: "un particulier (éditeur non professionnel)",
  editorAddress: "conformément à l'article 6-III-2 de la loi n° 2004-575 du 21 juin 2004 (LCEN), l'identité de l'éditeur a été communiquée à l'hébergeur et est tenue à la disposition de l'autorité judiciaire.",
  updated: "5 décembre 2026",
  ads: false,                                   // true le jour où la publicité est activée (voir aussi ADS_ENABLED dans consent.js)
};
// Tant que true : les fiches joueurs d'exemple ne sont PAS indexées par Google (données fictives).
export const SAMPLE_MODE = true;

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const TEAMS = { ATL:"Atlanta Hawks", BOS:"Boston Celtics", BKN:"Brooklyn Nets", CHA:"Charlotte Hornets", CHI:"Chicago Bulls", CLE:"Cleveland Cavaliers", DAL:"Dallas Mavericks", DEN:"Denver Nuggets", DET:"Detroit Pistons", GSW:"Golden State Warriors", HOU:"Houston Rockets", IND:"Indiana Pacers", LAC:"LA Clippers", LAL:"Los Angeles Lakers", MEM:"Memphis Grizzlies", MIA:"Miami Heat", MIL:"Milwaukee Bucks", MIN:"Minnesota Timberwolves", NOP:"New Orleans Pelicans", NYK:"New York Knicks", OKC:"Oklahoma City Thunder", ORL:"Orlando Magic", PHI:"Philadelphia 76ers", PHX:"Phoenix Suns", POR:"Portland Trail Blazers", SAC:"Sacramento Kings", SAS:"San Antonio Spurs", TOR:"Toronto Raptors", UTA:"Utah Jazz", WAS:"Washington Wizards" };
export const TEAM_COLOR = { ATL:"#E03A3E", BOS:"#1B9A4F", BKN:"#9EA2A8", CHA:"#1D8FA6", CHI:"#CE1141", CLE:"#B0275B", DAL:"#0A6CC9", DEN:"#FEC524", DET:"#C8102E", GSW:"#FFC72C", HOU:"#CE1141", IND:"#FDBB30", LAC:"#4A7BD0", LAL:"#7B4FB8", MEM:"#5D76A9", MIA:"#C1233F", MIL:"#1F8F4E", MIN:"#3D8BCB", NOP:"#B59A5B", NYK:"#2E7DD1", OKC:"#007AC1", ORL:"#0077C0", PHI:"#1F7FD0", PHX:"#E56020", POR:"#E03A3E", SAC:"#8A5AC8", SAS:"#C4CED4", TOR:"#CE1141", UTA:"#F9A01B", WAS:"#E31837" };
export const dot = a => `<i class="dot" style="--c:${TEAM_COLOR[a] || "#7a8699"}"></i>`;

const NAV = [["/", "À la une"], ["/calendrier", "Calendrier"], ["/equipes", "Équipes"], ["/joueurs", "Joueurs"], ["/statistiques", "Statistiques"], ["/classement", "Classement"], ["/playoffs", "Playoffs"], ["/nba-cup", "NBA Cup"], ["/programme-tv", "Programme TV"]];

const TICKER = `<div class="ticker-shell">
    <div class="ticker-top">
      <div class="ticker-switch" role="group" aria-label="Type de matchs">
        <button class="ticker-tab active" data-ticker="results">Matchs de la nuit</button>
        <button class="ticker-tab" data-ticker="upcoming">Prochains matchs <span aria-hidden="true">→</span></button>
      </div>
      <div class="ticker-status"><span class="live-dot"></span><span id="refresh-label">Actualisation dans 05:00</span><button id="refresh-btn" aria-label="Actualiser">↻</button></div>
    </div>
    <div class="ticker-line">
      <button class="ticker-arrow" id="ticker-prev" aria-label="Défiler à gauche">‹</button>
      <div class="ticker-track" id="ticker-track" tabindex="0" aria-label="Scores et prochains matchs"></div>
      <button class="ticker-arrow" id="ticker-next" aria-label="Défiler à droite">›</button>
    </div>
  </div>`;
const MODAL = `<dialog id="match-modal" class="match-modal"><div class="modal-head"><div><p class="eyebrow">FEUILLE DE MATCH</p><h2 id="modal-title">Boxscore</h2></div><button class="modal-close" id="modal-close" aria-label="Fermer">×</button></div><p class="modal-note"></p><div class="table-wrap"><table><thead><tr><th>Joueur</th><th>MIN</th><th>PTS</th><th>REB</th><th>PD</th><th>INT</th><th>CTR</th></tr></thead><tbody id="boxscore-body"></tbody></table></div></dialog>`;

export function page({ title, description, path, body, active = "", robots = "index,follow", extraHead = "" }) {
  const url = SITE.domain + path, full = title.includes(SITE.name) ? title : `${title} — ${SITE.name}`;
  return `<!doctype html>
<html lang="fr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0a0f1a">
<title>${esc(full)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}"><link rel="icon" type="image/png" href="/favicon-48.png" sizes="48x48"><link rel="icon" type="image/png" href="/icon-192.png" sizes="192x192"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="shortcut icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="robots" content="${robots}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${SITE.name}"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:locale" content="fr_FR">
<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/barlow-condensed-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/style.css">${extraHead}
</head>
<body data-theme="dark" data-ssr="1"><script>try{if(localStorage.getItem("ltb-theme")==="light")document.body.dataset.theme="light"}catch(e){}</script>
${TICKER}
<header class="site-header">
<a class="brand" href="/" aria-label="${SITE.name}, accueil"><img class="brand-logo brand-logo-dark" src="/logo-dark.svg" alt="${SITE.name}"><img class="brand-logo brand-logo-light" src="/logo-light.svg" alt="" aria-hidden="true"></a>
<nav class="main-nav" aria-label="Navigation principale">${NAV.map(([h, l]) => `<a class="nav-link${h === active ? " active" : ""}" href="${h}">${l}</a>`).join("")}</nav>
<button class="theme-toggle" id="theme-toggle" aria-label="Changer de thème"><span class="theme-icon">☼</span><span class="theme-label">Mode clair</span></button>
<button class="mobile-menu" id="mobile-menu" aria-label="Ouvrir le menu">☰</button>
</header>
<main class="container">${body}</main>
${footer()}
${MODAL}
<script src="/site.js" defer></script><script src="/app.js" defer></script><script src="/consent.js" defer></script>
</body></html>`;
}

export function footer() {
  return `<footer class="site-footer"><div class="footer-inner"><div class="footer-brand"><a class="brand" href="/" aria-label="${SITE.name}"><img class="brand-logo brand-logo-dark" src="/logo-dark.svg" alt=""><img class="brand-logo brand-logo-light" src="/logo-light.svg" alt="" aria-hidden="true"></a><p>Le média indépendant des passionnés NBA.</p></div>
<nav class="footer-links" aria-label="Liens légaux"><a href="/actu">Actualités</a><a href="/programme-tv">Programme TV</a><a href="/mentions-legales">Mentions légales</a><a href="/confidentialite">Confidentialité</a><a href="/cookies">Cookies</a><a href="/contact">Contact</a><button type="button" class="link-button" data-cookie-settings${SITE.ads ? "" : " hidden"}>Gérer mes cookies</button></nav>
<div class="legal-box"><h3>Non-affiliation</h3><p>« ${SITE.name} » est un média indépendant. Ce site n'est ni affilié, ni associé, ni autorisé, ni approuvé par la National Basketball Association (NBA), ses franchises ou ses joueurs. Les noms d'équipes, de joueurs et marques cités restent la propriété de leurs détenteurs respectifs et sont mentionnés dans un cadre purement éditorial et informatif.</p></div>
<div class="footer-bottom"><span>© <span id="year">${new Date().getFullYear()}</span> ${SITE.name} · Média indépendant</span><span>Fait pour les fans, avec passion 🏀</span></div></div></footer>`;
}

export const html = (body, status = 200, cache = "public, max-age=600") => new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": cache } });
