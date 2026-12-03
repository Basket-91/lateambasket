// Bannière de consentement aux cookies (CNIL) : refuser aussi simple qu'accepter, choix conservé 6 mois.
// ⚠️ Solution provisoire : pour diffuser AdSense dans l'EEE, Google exige une CMP certifiée (ex. Funding Choices, gratuit dans AdSense).
(function () {
  var ADS_ENABLED = false; // false : aucune publicité, aucun traceur -> pas de bannière. Passer à true le jour où AdSense est activé (et mettre SITE.ads = true dans layout.js).
  if (!ADS_ENABLED) return;
  document.querySelectorAll("[data-cookie-settings]").forEach(function (b) { b.hidden = false; });
  var KEY = "ltb-consent", MONTHS = 6, ADS_CLIENT = ""; // ex. "ca-pub-XXXXXXXXXXXXXXXX" une fois le compte AdSense validé
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.exp > Date.now()) return v; } catch (e) {} return null; }
  function save(ads) { try { localStorage.setItem(KEY, JSON.stringify({ ads: !!ads, exp: Date.now() + MONTHS * 30 * 864e5 })); } catch (e) {} apply(); }
  function apply() {
    var c = read();
    document.dispatchEvent(new CustomEvent("ltb-consent", { detail: { ads: !!(c && c.ads) } }));
    if (c && c.ads && ADS_CLIENT && !document.getElementById("ltb-adsense")) { var s = document.createElement("script"); s.id = "ltb-adsense"; s.async = true; s.crossOrigin = "anonymous"; s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + ADS_CLIENT; document.head.appendChild(s); }
  }
  function close() { var e = document.getElementById("cookie-banner"); if (e) e.remove(); }
  function show(custom) {
    close();
    var d = document.createElement("div"); d.id = "cookie-banner"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Consentement aux cookies");
    var cur = read();
    d.innerHTML = '<div class="cb-text"><h2>Vos choix sur les cookies</h2><p>Nous utilisons le stockage local pour mémoriser vos préférences (nécessaire). Avec votre accord, nos partenaires publicitaires peuvent aussi utiliser des cookies pour afficher et mesurer des annonces. <a href="/cookies">En savoir plus</a></p>' +
      (custom ? '<label class="cb-opt"><input type="checkbox" checked disabled> Nécessaires (toujours actifs)</label><label class="cb-opt"><input type="checkbox" id="cb-ads"' + (cur && cur.ads ? " checked" : "") + '> Publicité et mesure</label>' : "") + '</div>' +
      '<div class="cb-actions">' + (custom ? '<button class="cb-btn" data-a="save">Enregistrer mes choix</button>' : '<button class="cb-btn" data-a="refuse">Tout refuser</button><button class="cb-btn" data-a="custom">Personnaliser</button><button class="cb-btn" data-a="accept">Tout accepter</button>') + '</div>';
    d.addEventListener("click", function (e) { var a = e.target.getAttribute && e.target.getAttribute("data-a"); if (!a) return; if (a === "custom") return show(true); if (a === "save") save(document.getElementById("cb-ads").checked); else save(a === "accept"); close(); });
    document.body.appendChild(d);
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-cookie-settings]")) show(true); });
  if (read()) apply(); else show(false);
})();
