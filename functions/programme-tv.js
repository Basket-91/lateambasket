// /programme-tv — page rendue côté serveur à partir de diffusions.json (indexable par Google).
import { page, html, esc, dot, TEAMS } from "./_lib/layout.js";

const CH = { bein1: ["beIN SPORTS 1", "bein"], bein2: ["beIN SPORTS 2", "bein"], bein3: ["beIN SPORTS 3", "bein"], bein: ["beIN SPORTS", "bein"], prime: ["Prime Video", "prime"] };
const DAY = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" });
const KEY = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });
const HOUR = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });
const NY = new Intl.DateTimeFormat("fr-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });
const WD = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "short" });
const DAYU = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

export async function onRequestGet({ request, env }) {
  let data = { games: [], updated: "" };
  try { const r = await env.ASSETS.fetch(new Request(new URL("/diffusions.json", request.url))); if (r.ok) data = await r.json(); } catch (e) {}
  const now = Date.now();
  const list = (data.games || []).map(([iso, a, b, c]) => ({ ts: Date.parse(iso), a, b, c })).filter(x => x.ts && CH[x.c] && x.ts > now - 3 * 36e5 && x.ts < now + 30 * 864e5).sort((x, y) => x.ts - y.ts);
  const days = [];
  // Regroupement par « journée NBA » (date américaine) : les matchs de la nuit suivent ceux de la soirée
for (const g of list) { const k = NY.format(g.ts); let d = days.find(x => x.k === k); if (!d) days.push(d = { k, label: cap(DAYU.format(new Date(k + "T12:00:00Z"))), games: [] }); d.games.push(g); }
days.sort((a, b) => a.k < b.k ? -1 : 1); days.forEach(d => d.games.sort((x, y) => x.ts - y.ts));
  const bein = list.filter(g => g.c.startsWith("bein")).length, prime = list.length - bein;
  const body = `<section class="page active"><div class="page-heading"><div><p class="eyebrow">OÙ REGARDER LA NBA EN FRANCE</p><h1>Programme TV NBA</h1><p class="section-subtitle">Les matchs diffusés en direct sur beIN SPORTS et Prime Video, à l'heure de Paris.</p></div><span class="edition-pill">MIS À JOUR LE ${esc((data.updated || "").split("-").reverse().join("/"))}</span></div>
<div class="prog-intro"><p>La NBA est diffusée en France par <strong>beIN SPORTS</strong> (jusqu'à plusieurs rencontres par semaine, annoncées environ une semaine à l'avance) et par <strong>Prime Video</strong> (programme de la saison annoncé à l'avance). Tous les autres matchs sont disponibles sur le League Pass.</p><p class="prog-stats"><span class="tv bein">${bein} match(s) sur beIN SPORTS</span><span class="tv prime">${prime} match(s) sur Prime Video</span></p></div>
${days.length ? days.map(d => `<section class="prog-day"><h2>${esc(d.label)}</h2><div class="prog-list">${d.games.map(g => `<div class="prog-row"><span class="prog-time">${HOUR.format(g.ts)}${KEY.format(g.ts) !== d.k ? `<small class="prog-next">${esc(WD.format(g.ts).replace(".", ""))}</small>` : ""}</span><span class="prog-match">${dot(g.a)}<b>${esc(TEAMS[g.a] || g.a)}</b><span class="muted">–</span>${dot(g.b)}<b>${esc(TEAMS[g.b] || g.b)}</b></span><span class="tv ${CH[g.c][1]}">${CH[g.c][0]}</span></div>`).join("")}</div></section>`).join("") : '<div class="panel"><p class="empty-state">Aucune diffusion annoncée pour le moment. Reviens bientôt.</p></div>'}
<p class="broadcast-footnote">Programmation relevée auprès des chaînes et de sources spécialisées (beIN SPORTS, Prime Video, Basket USA). Elle peut être modifiée par les diffuseurs : vérifie toujours sur leur guide officiel.</p></section>`;
  return html(page({ title: "Programme TV NBA : où regarder les matchs en France", description: "Le programme TV de la NBA en France : les matchs diffusés sur beIN SPORTS et Prime Video, jour par jour, à l'heure de Paris.", path: "/programme-tv", body, active: "/programme-tv" }), 200, "public, max-age=900");
}
