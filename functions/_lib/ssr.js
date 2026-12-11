// Contenu rendu côté serveur pour Google : l'application remplace ensuite ces blocs par sa version interactive.
import { onRequestGet as hlGet } from "../api/hl.js";
import { listArticles } from "./store.js";
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const stv = (row, name) => { const s = (row.statistics || []).find(x => x.displayName === name); return s ? s.value : undefined; };
const streakFr = v => { const m = /^([WL])(\d+)$/i.exec(String(v || "")); return m ? m[2] + (m[1].toUpperCase() === "W" ? "V" : "D") : "—"; };
const rk = n => n <= 6 ? "g" : n <= 10 ? "o" : "n";

export async function standings(request, env) {
  try {
    const d = new Date(), year = (d.getMonth() >= 9 ? d.getFullYear() : d.getFullYear() - 1) + 1;
    const r = await hlGet({ request: new Request(new URL(`/api/hl?p=standings&leagueType=NBA&year=${year}&limit=20`, request.url)), env, waitUntil() {} });
    if (!r.ok) return null;
    const j = await r.json(), out = {};
    for (const [conf, abbr] of [["East", "EAST"], ["West", "WEST"]]) {
      const c = (j.data || []).filter(x => String(x.abbreviation).toUpperCase() === abbr), it = c.find(x => /regular/i.test(x.seasonType || "")) || c[0];
      if (!it || !(it.data || []).length) return null;
      out[conf] = it.data.map(row => {
        const l = Number(stv(row, "Losses")) || 0, pct = parseFloat(stv(row, "Win Percentage")) || 0; let w = stv(row, "Wins");
        w = w !== undefined ? Number(w) : (pct > 0 && pct < 1 ? Math.round(pct * l / (1 - pct)) : 0);
        return { name: row.team.displayName || row.team.name, w, l, pct, pos: Number(stv(row, "Position")) || 99, streak: streakFr(stv(row, "Streak")) };
      }).sort((a, b) => a.pos - b.pos || b.pct - a.pct);
    }
    return out;
  } catch (e) { return null; }
}
export const tableRows = list => list.map((r, i) => `<tr class="${i === 5 || i === 9 ? "cut" : ""}"><td class="rk-cell"><span class="rk ${rk(i + 1)}">${i + 1}</span></td><td class="team-pair">${esc(r.name)}</td><td>${r.w}</td><td>${r.l}</td><td>${(r.pct * 100).toFixed(1).replace(".", ",")}%</td><td>${esc(r.streak)}</td></tr>`).join("");
export const homeRows = list => list.slice(0, 10).map((r, i) => `<div class="st-row${i === 5 || i === 9 ? " cut" : ""}"><span class="rk ${rk(i + 1)}">${i + 1}</span><span class="st-team"><b>${esc(r.name)}</b></span><span class="st-rec">${r.w}-${r.l}</span><span class="st-pct">${(r.pct * 100).toFixed(1).replace(".", ",")}%</span></div>`).join("");

const bigImg = u => String(u || "").replace(/\/500px-/, "/960px-").replace(/([?&]w=)500\b/, "$1960");
// Carte « À la une » de l'accueil : le dernier article (photo en fond, titre, résumé, bouton)
export async function featureCard(env) {
  try {
    const a = (await listArticles(env))[0]; if (!a) return "";
    const bg = a.img ? ` style="background:linear-gradient(180deg,#0b122066 0%,#0b1220b3 45%,#0b1220f2 100%),url('${esc(bigImg(a.img))}') ${esc(a.imgPos || "50% 30%")}/cover no-repeat"` : "";
    return `<a class="feature-card feature-art" href="/actu/${esc(a.slug)}"${bg}><div class="feature-kicker">À LA UNE <span>✦</span></div><div class="feature-content"><span class="tag">${esc(a.cat)}</span><h2>${esc(a.title)}</h2><p>${esc(a.desc)}</p><span class="primary-button">Lire l’article <span>→</span></span></div></a>`;
  } catch (e) { return ""; }
}
export async function newsCards(env) {
  try {
    const all = await listArticles(env);
    return (all.length > 1 ? all.slice(1, 4) : all).map((a, i) => `<a class="news-card" href="/actu/${esc(a.slug)}"><div class="news-art${a.img ? " has-img" : ""}"${a.img ? ` style="background-image:url('${esc(a.img)}');background-position:${esc(a.imgPos || '50% 25%')}"` : ""}>${a.img ? "" : ["NBA", "FOCUS", "24/7"][i] || "NBA"}</div><div class="news-copy"><small>${esc(a.cat)}</small><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p></div></a>`).join("");
  } catch (e) { return ""; }
}

const TEAMS = ["Atlanta Hawks", "Boston Celtics", "Brooklyn Nets", "Charlotte Hornets", "Chicago Bulls", "Cleveland Cavaliers", "Dallas Mavericks", "Denver Nuggets", "Detroit Pistons", "Golden State Warriors", "Houston Rockets", "Indiana Pacers", "Los Angeles Clippers", "Los Angeles Lakers", "Memphis Grizzlies", "Miami Heat", "Milwaukee Bucks", "Minnesota Timberwolves", "New Orleans Pelicans", "New York Knicks", "Oklahoma City Thunder", "Orlando Magic", "Philadelphia 76ers", "Phoenix Suns", "Portland Trail Blazers", "Sacramento Kings", "San Antonio Spurs", "Toronto Raptors", "Utah Jazz", "Washington Wizards"];
export const teamList = () => `<ul class="seo-list">${TEAMS.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
