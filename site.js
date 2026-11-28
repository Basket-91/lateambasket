// Comportements communs des pages rendues côté serveur (thème, menu mobile)
(function () {
  var b = document.body, $ = function (s) { return document.querySelector(s); };
  function label() { var l = b.dataset.theme === "light"; var i = $(".theme-icon"), t = $(".theme-label"); if (i) i.textContent = l ? "☾" : "☼"; if (t) t.textContent = l ? "Mode sombre" : "Mode clair"; }
  label();
  var tg = $("#theme-toggle"); if (tg) tg.onclick = function () { b.dataset.theme = b.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("ltb-theme", b.dataset.theme); } catch (e) {} label(); };
  var mm = $("#mobile-menu"); if (mm) mm.onclick = function () { $(".main-nav").classList.toggle("open"); };
})();
