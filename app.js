/* La Team Basket — app.js (V3 : refonte, diffuseurs FR, tableau des playoffs) */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const TZ = "Europe/Paris";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const sleep = ms => new Promise(r => setTimeout(r, ms));

const FRENCH = ["Victor Wembanyama", "Zaccharie Risacher", "Alex Sarr", "Rudy Gobert", "Bilal Coulibaly", "Guerschon Yabusele", "Nicolas Batum", "Ousmane Dieng", "Tidjane Salaun", "Pacome Dadiet", "Noa Essengue", "Joan Beringer", "Hugo Besson", "Mohamed Diawara", "Rayan Rupert", "Killian Hayes", "Theo Maledon", "Sidy Cissoko", "Moussa Diabate", "Vincent Poirier", "Frank Ntilikina", "Evan Fournier"].map(norm);
const CONF = { East: "Est", West: "Ouest" };
const news = [["ANALYSE", "Les nouvelles tendances tactiques à suivre cette saison", "Décryptage des ajustements qui changent le visage du jeu."], ["FOCUS JOUEUR", "Les jeunes talents qui prennent une nouvelle dimension", "Tour d'horizon des progressions à surveiller."], ["DANS LA LIGUE", "La course aux premières places est lancée", "Les premières tendances de la saison se dessinent."]];

// Couleurs des équipes (points colorés), légèrement éclaircies pour le fond sombre.
const TEAM_COLOR = { ATL:"#E03A3E", BOS:"#1B9A4F", BKN:"#9EA2A8", CHA:"#1D8FA6", CHI:"#CE1141", CLE:"#B0275B", DAL:"#0A6CC9", DEN:"#FEC524", DET:"#C8102E", GSW:"#FFC72C", HOU:"#CE1141", IND:"#FDBB30", LAC:"#4A7BD0", LAL:"#7B4FB8", MEM:"#5D76A9", MIA:"#C1233F", MIL:"#1F8F4E", MIN:"#3D8BCB", NOP:"#B59A5B", NYK:"#2E7DD1", OKC:"#007AC1", ORL:"#0077C0", PHI:"#1F7FD0", PHX:"#E56020", POR:"#E03A3E", SAC:"#8A5AC8", SAS:"#C4CED4", TOR:"#CE1141", UTA:"#F9A01B", WAS:"#E31837" };
const dot = a => `<i class="dot" style="--c:${TEAM_COLOR[a] || "#7a8699"}"></i>`;
const FLAG = '<span class="flag-fr" role="img" aria-label="France"></span>';
const shortName = n => { const p = String(n || "").trim().split(/\s+/); return p.length > 1 ? p[0][0] + ". " + p.slice(1).join(" ") : (p[0] || ""); };

// MVP des finales (1980 → 2026)
const FMVP = { 1980:"Magic Johnson", 1981:"Cedric Maxwell", 1982:"Magic Johnson", 1983:"Moses Malone", 1984:"Larry Bird", 1985:"Kareem Abdul-Jabbar", 1986:"Larry Bird", 1987:"Magic Johnson", 1988:"James Worthy", 1989:"Joe Dumars", 1990:"Isiah Thomas", 1991:"Michael Jordan", 1992:"Michael Jordan", 1993:"Michael Jordan", 1994:"Hakeem Olajuwon", 1995:"Hakeem Olajuwon", 1996:"Michael Jordan", 1997:"Michael Jordan", 1998:"Michael Jordan", 1999:"Tim Duncan", 2000:"Shaquille O'Neal", 2001:"Shaquille O'Neal", 2002:"Shaquille O'Neal", 2003:"Tim Duncan", 2004:"Chauncey Billups", 2005:"Tim Duncan", 2006:"Dwyane Wade", 2007:"Tony Parker", 2008:"Paul Pierce", 2009:"Kobe Bryant", 2010:"Kobe Bryant", 2011:"Dirk Nowitzki", 2012:"LeBron James", 2013:"LeBron James", 2014:"Kawhi Leonard", 2015:"Andre Iguodala", 2016:"LeBron James", 2017:"Kevin Durant", 2018:"Kevin Durant", 2019:"Kawhi Leonard", 2020:"LeBron James", 2021:"Giannis Antetokounmpo", 2022:"Stephen Curry", 2023:"Nikola Jokić", 2024:"Jaylen Brown", 2025:"Shai Gilgeous-Alexander", 2026:"Jalen Brunson" };

// Diffusions en France : fichier diffusions.json (à mettre à jour à la main ; beIN SPORTS annonce ~1 semaine à l'avance).
// Chaque entrée : [coup d'envoi UTC, équipe, équipe, chaîne]
const CH = { bein1: ["beIN SPORTS 1", "beIN 1", "bein"], bein2: ["beIN SPORTS 2", "beIN 2", "bein"], bein3: ["beIN SPORTS 3", "beIN 3", "bein"], bein: ["beIN SPORTS", "beIN", "bein"], prime: ["Prime Video", "Prime Video", "prime"] };
const TV = { list: [], loaded: false, updated: "" };
async function loadDiffusions() {
  try {
    const r = await fetch("/diffusions.json", { cache: "no-cache" });
    if (r.ok) { const d = await r.json(); TV.list = (d.games || []).map(([iso, a, b, c]) => ({ ts: Date.parse(iso), a, b, pair: [a, b].sort().join("|"), ch: c })).filter(x => x.ts && CH[x.ch]); TV.updated = d.updated || ""; }
  } catch (e) { /* sans fichier : « à confirmer » partout */ }
  TV.loaded = true;
}
// Programmations ponctuelles antérieures (sans heure) — conservées pour l'historique
const BROADCASTS = [
  { date: "2026-10-23", teams: ["NYK","BOS"], channel: "Prime Video" }, { date: "2026-10-24", teams: ["HOU","SAS"], channel: "Prime Video" },
  { date: "2026-10-31", teams: ["NYK","PHI"], channel: "Prime Video" }, { date: "2026-10-31", teams: ["LAL","GSW"], channel: "Prime Video" },
  { date: "2026-11-08", teams: ["CHI","PHI"], channel: "Prime Video" }, { date: "2026-11-09", teams: ["DET","LAL"], channel: "beIN SPORTS 2" },
  { date: "2026-11-09", teams: ["MIL","BOS"], channel: "beIN SPORTS 1" }, { date: "2026-11-15", teams: ["PHI","IND"], channel: "Prime Video" },
  { date: "2026-11-15", teams: ["PHX","LAL"], channel: "beIN SPORTS 1" }
];
const broadcastFor = g => {
  const pair = [g.away, g.home].sort().join("|"), win = g.hasTime ? 4 * 36e5 : 30 * 36e5;
  const t = TV.list.find(x => x.pair === pair && Math.abs(x.ts - g.ts) < win);
  if (t) { const c = CH[t.ch]; return { channel: c[0], short: c[1], cls: c[2] }; }
  const old = BROADCASTS.find(x => x.date === ymd(g.when) && x.teams.slice().sort().join("|") === pair);
  return old ? { channel: old.channel, short: old.channel.replace("beIN SPORTS", "beIN"), cls: /prime/i.test(old.channel) ? "prime" : "bein" } : null;
};
const effTs = g => { if (g.hasTime) return g.ts; const pair = [g.away, g.home].sort().join("|"), t = TV.list.find(x => x.pair === pair && Math.abs(x.ts - g.ts) < 30 * 36e5); return t ? t.ts : g.ts; };
const tvChip = (b, full = true) => `<span class="tv ${b.cls}">${esc(full ? b.channel : b.short)}</span>`;
const broadcastMarkup = g => { const b = broadcastFor(g); return b ? `<span class="broadcast-chip ${b.cls}">${esc(b.channel)}</span>` : `<span class="broadcast-pending">${g.final ? "—" : "À confirmer"}</span>`; };
function showBroadcasts() {
  const el = $("#broadcast-tonight"); if (!el) return;
  const list = TV.list.filter(x => x.ts > Date.now() - 3 * 36e5).sort((a, b) => a.ts - b.ts).slice(0, 6);
  el.innerHTML = list.map(x => { const c = CH[x.ch], d = new Date(x.ts); return `<div class="broadcast-row"><div><b>${dot(x.a)} ${esc(x.a)} – ${dot(x.b)} ${esc(x.b)}</b><small>${x.ts < Date.now() ? '<span class="live-label">● EN DIRECT</span>' : fmtDay(d) + " · " + fmtTime(d)}</small></div><span class="broadcast-chip ${c[2]}">${esc(c[0])}</span></div>`; }).join("") || '<div class="empty-state">Aucune diffusion annoncée pour le moment.</div>';
}

const state = { tickerMode: "results", countdown: 300, windowGames: [], teams: null, season: null, noStats: false, nightStats: null, boxCache: new Map(), hlDays: new Map(), modalToken: 0, calLimit: 60, activeTeam: null, playoffToken: 0, gameIndex: new Map(), calMonths: new Map(), calGames: null, calToken: 0, sl: null, statsMode: "night", statsModeSet: false, tops: new Map(), topsLoaded: new Map() };

/* ---------- Couche API ---------- */
class ApiError extends Error { constructor(status) { super("API " + status); this.status = status; } }
const memCache = new Map();

async function nba(path, params = {}, retries = 3) {
  const qs = new URLSearchParams({ path });
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) v.forEach(x => qs.append(k, x)); else qs.append(k, v);
  }
  const key = qs.toString();
  const hit = memCache.get(key);
  if (hit && Date.now() - hit.t < 5 * 60 * 1000) return hit.d;
  for (let i = 0; i <= retries; i++) {
    const r = await fetch("/api/nba?" + key);
    if (r.status === 429 && i < retries) { await sleep(13000); continue; } // limite : 5 requêtes / minute
    if (!r.ok) throw new ApiError(r.status);
    const d = await r.json();
    memCache.set(key, { t: Date.now(), d });
    return d;
  }
}

async function fetchAll(path, params = {}, maxPages = 10, onPage) {
  let out = [], cursor = null, page = 0;
  do {
    const d = await nba(path, { ...params, per_page: 100, ...(cursor ? { cursor } : {}) });
    out = out.concat(d.data || []);
    cursor = d.meta && d.meta.next_cursor ? d.meta.next_cursor : null;
    page++;
    if (onPage) onPage(page, out.length);
  } while (cursor && page < maxPages);
  return out;
}

/* ---------- Dates ---------- */
const ymd = d => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
const addDays = n => new Date(Date.now() + n * 864e5);
const fmtDay = d => new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "numeric", month: "short" }).format(d);
const fmtTime = d => new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(d);
const fmtLong = ds => new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(ds + "T12:00:00Z"));
const whenFr = g => g.hasTime ? `${fmtDay(g.when)} · ${fmtTime(g.when)}` : fmtDay(g.when);
function currentSeason() { const d = new Date(); return d.getMonth() >= 9 ? d.getFullYear() : d.getFullYear() - 1; }

/* ---------- Normalisation des matchs ---------- */
function normGame(r) {
  const status = String(r.status || "");
  const final = /final/i.test(status);
  const scheduled = /^\d{4}-\d{2}-\d{2}T/.test(status);
  const live = !final && !scheduled;
  const iso = r.datetime || (scheduled ? status : null);
  const when = iso ? new Date(iso) : new Date(String(r.date).slice(0, 10) + "T12:00:00Z");
  return {
    id: r.id, date: String(r.date).slice(0, 10), raw: r, final, live, hasTime: !!iso, when, ts: when.getTime(),
    away: r.visitor_team.abbreviation, home: r.home_team.abbreviation, awayId: r.visitor_team.id, homeId: r.home_team.id,
    a: r.visitor_team_score, h: r.home_team_score,
    liveLabel: live ? `${r.period ? r.period + "e QT" : "En cours"}${r.time ? " · " + r.time : ""}` : ""
  };
}
const findGame = id => state.windowGames.find(g => g.id === id) || state.gameIndex.get(id) || (state.season && state.season.games.find(g => g.id === id));
function lastNight() {
  const f = state.windowGames.filter(g => g.final);
  if (!f.length) return [];
  const d = f.map(g => g.date).sort().pop();
  return f.filter(g => g.date === d);
}

/* ---------- Chargement des données ---------- */
async function loadWindow() {
  const d = await nba("games", { start_date: ymd(addDays(-3)), end_date: ymd(addDays(4)), per_page: 100 });
  state.windowGames = (d.data || []).map(normGame).sort((a, b) => a.ts - b.ts);
}
/* ---------- Couche Highlightly (feuilles de match, via /api/hl) ---------- */
const OLD_MS = 4 * 36e5; // au-delà de 4 h après le coup d'envoi, un match est considéré comme définitivement terminé
async function hl(p, params = {}, final = false) {
  const qs = new URLSearchParams({ p });
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) qs.append(k, v);
  if (final) qs.set("final", "1");
  const key = "hl:" + qs.toString();
  const hit = memCache.get(key);
  if (hit && Date.now() - hit.t < 5 * 60 * 1000) return hit.d;
  const r = await fetch("/api/hl?" + qs.toString());
  if (!r.ok) throw new ApiError(r.status);
  const d = await r.json();
  memCache.set(key, { t: Date.now(), d });
  return d;
}
const sameTeam = (h, b) => norm(h.displayName || "") === norm(b.full_name || "") || (!!h.abbreviation && h.abbreviation === b.abbreviation);
async function hlMatches(d) {
  const c = state.hlDays.get(d);
  if (c && Date.now() - c.t < 10 * 60 * 1000) return c.list;
  const r = await hl("matches", { league: "NBA", date: d, timezone: TZ, limit: 100 });
  const list = r.data || [];
  state.hlDays.set(d, { t: Date.now(), list });
  return list;
}
async function hlMatch(g) {
  for (const d of [...new Set([ymd(g.when), ymd(new Date(g.ts + 864e5)), ymd(new Date(g.ts - 864e5))])]) {
    const m = (await hlMatches(d)).find(x => sameTeam(x.homeTeam, g.raw.home_team) && sameTeam(x.awayTeam, g.raw.visitor_team));
    if (m) return m;
  }
  return null;
}
const STAT = { min: "Total Minutes Played", pts: "Total Points Scored", fgm: "Successful Field Goals", fga: "Total Field Goals", tpm: "Successful 3PT Field Goals", tpa: "Total 3PT Field Goals", ftm: "Successful Free Throws", fta: "Total Free Throws", reb: "Total Rebounds", ast: "Total Assists", tov: "Total Turnovers", stl: "Total Steals", blk: "Total Blocks", oreb: "Total Offensive Rebounds", dreb: "Total Defensive Rebounds", pf: "Total Fouls", pm: "Plus Minus" };
function parsePlayer(p) {
  const o = { id: p.player && p.player.id, name: (p.player && p.player.name) || "", jersey: p.player && p.player.jersey };
  const list = p.statistics || [];
  for (const [k, n] of Object.entries(STAT)) { const s = list.find(x => x.name === n); o[k] = s ? Number(s.value) || 0 : 0; }
  return o;
}
function parseBox(raw, m) {
  const teams = (Array.isArray(raw) ? raw : []).map(t => ({ id: t.team && t.team.id, players: (t.boxScores || []).map(parsePlayer) }));
  const home = teams.find(t => t.id === m.homeTeam.id) || teams[0];
  const away = teams.find(t => t.id === m.awayTeam.id) || teams[1];
  return { home: home || { players: [] }, away: away || { players: [] } };
}
/* Feuilles de match archivées sur le serveur (KV) : lecture instantanée, sans toucher au quota Highlightly */
const noArch = new Set();
async function getArchived(g) {
  if (noArch.has(g.id)) return null;
  try {
    const r = await fetch("/api/archive?id=" + g.id);
    if (!r.ok) { noArch.add(g.id); return null; }
    const a = await r.json();
    const pl = list => list.map(p => { const o = { ...p, id: p.i, name: p.n, jersey: p.j }; delete o.i; delete o.n; delete o.j; delete o.s; return o; });
    const st = new Set();
    [...a.h, ...a.a].forEach(p => { if (p.s) { st.add(p.i); st.add(norm(p.n || "")); } });
    return { t: Date.now(), match: { id: a.m, homeTeam: { displayName: a.hn }, awayTeam: { displayName: a.an }, state: { score: { awayTeam: a.q.a, homeTeam: a.q.h } } }, box: { home: { players: pl(a.h) }, away: { players: pl(a.a) } }, ready: true, starters: st, archived: true };
  } catch (e) { return null; }
}
async function getBox(g) {
  if (!g.final && !g.live) return null;
  const old = Date.now() - g.ts > OLD_MS, c = state.boxCache.get(g.id);
  if (c && ((old && c.ready) || Date.now() - c.t < 120000)) return c;
  if (old && g.final) { const a = await getArchived(g); if (a) { state.boxCache.set(g.id, a); return a; } }
  const m = await hlMatch(g);
  if (!m) return null;
  const box = parseBox(await hl("box-score/" + m.id, {}, old), m);
  const ready = box.home.players.some(p => p.min > 0) && box.away.players.some(p => p.min > 0);
  const out = { t: Date.now(), match: m, box, ready, starters: c ? c.starters : null };
  state.boxCache.set(g.id, out);
  return out;
}
async function getStarters(g, c) {
  if (c.starters) return c.starters;
  const s = new Set();
  try {
    const l = await hl("lineups/" + c.match.id, {}, Date.now() - g.ts > OLD_MS);
    for (const side of [l.home, l.away]) for (const p of (side && side.lineup) || []) if (p.isStarter) { s.add(p.id); s.add(norm(p.player || "")); }
    c.starters = s;
  } catch (e) { /* titulaires indisponibles : on affiche sans séparation */ }
  return s;
}
function boxRows(g, c) {
  const rows = [];
  [[c.box.home, g.homeId, g.home], [c.box.away, g.awayId, g.away]].forEach(([side, id, ab]) => side.players.filter(p => p.min > 0).forEach(p => {
    const parts = p.name.trim().split(/\s+/);
    rows.push({ player: { first_name: parts[0] || "?", last_name: parts.slice(1).join(" ") || parts[0] || "?" }, team: { id, abbreviation: ab }, game: { id: g.id }, min: p.min, pts: p.pts, reb: p.reb, ast: p.ast, stl: p.stl, blk: p.blk });
  }));
  return rows;
}
async function loadNightStats() {
  if (state.noStats) return;
  const games = lastNight();
  if (!games.length) { state.nightStats = []; return; }
  const rows = [];
  for (const g of games) {
    try { const c = await getBox(g); if (c) rows.push(...boxRows(g, c)); }
    catch (e) { if (e.status === 401 || e.status === 403) { state.noStats = true; return; } if (e.status === 429) break; }
  }
  state.nightStats = rows;
}
async function loadTeams() {
  if (state.teams) return state.teams;
  const d = await nba("teams");
  state.teams = (d.data || []).filter(t => t.id <= 30).sort((a, b) => a.full_name.localeCompare(b.full_name));
  return state.teams;
}

function computeRecords(games) {
  const rec = new Map();
  const get = t => { if (!rec.has(t.id)) rec.set(t.id, { t, w: 0, l: 0, last: [] }); return rec.get(t.id); };
  games.filter(g => g.final).sort((a, b) => a.ts - b.ts).forEach(g => {
    const R = g.raw, hw = R.home_team_score > R.visitor_team_score;
    const H = get(R.home_team), V = get(R.visitor_team);
    (hw ? H : V).w++; (hw ? V : H).l++;
    H.last.push(hw ? "V" : "D"); V.last.push(hw ? "D" : "V");
  });
  rec.forEach(r => {
    const l = r.last[r.last.length - 1]; let n = 0;
    for (let i = r.last.length - 1; i >= 0 && r.last[i] === l; i--) n++;
    r.streak = r.last.length ? n + l : "—";
  });
  return rec;
}
function standingsFor(records, conf) {
  return [...records.values()].filter(r => r.t.conference === conf && r.t.id <= 30)
    .sort((a, b) => (b.w / Math.max(1, b.w + b.l)) - (a.w / Math.max(1, a.w + a.l)) || b.w - a.w);
}

let seasonPromise = null;
function ensureSeason() {
  if (state.season && Date.now() - state.season.t < 15 * 60 * 1000) return Promise.resolve(state.season);
  if (seasonPromise) return seasonPromise;
  seasonPromise = (async () => {
    try {
      let year = currentSeason();
      const prog = n => $$(".season-progress").forEach(e => e.textContent = ` (page ${n})`);
      let raw = await fetchAll("games", { "seasons[]": year, postseason: "false" }, 15, prog);
      if (!raw.length) { year--; raw = await fetchAll("games", { "seasons[]": year, postseason: "false" }, 15, prog); }
      const games = raw.map(normGame).sort((a, b) => a.ts - b.ts);
      state.season = { year, games, records: computeRecords(games), t: Date.now() };
      return state.season;
    } finally { seasonPromise = null; }
  })();
  return seasonPromise;
}

/* ---------- Bandeau de scores + accueil ---------- */
function bestScorer(g) {
  if (!g.final) return null;
  const rows = (state.nightStats || []).filter(r => r.game && r.game.id === g.id && playedMin(r));
  if (rows.length) { const r = rows.reduce((a, b) => b.pts > a.pts ? b : a); return { name: shortName(fullName(r.player)), pts: r.pts }; }
  const l = state.tops.get(norm(g.raw.home_team.full_name) + "|" + norm(g.raw.visitor_team.full_name)) || [];
  const t = l.find(x => Math.abs(Date.parse(x[0] + "T12:00:00Z") - g.ts) < 20 * 36e5);
  return t && t[3] ? { name: shortName(t[3]), pts: t[4] } : null;
}
function gameCard(g) {
  const scored = g.final || g.live, b = broadcastFor(g), recs = hlRecords();
  const stat = g.final ? '<span class="tc-state final">Final</span>' : g.live ? '<span class="tc-state live">EN DIRECT</span>' : `<span class="tc-state up">${esc(fmtDay(g.when))}</span>`;
  const time = g.hasTime ? `<span class="tc-time">${esc(fmtTime(g.when))}</span>` : "";
  const rec = id => { const r = recs.get(norm(id)); return r ? `${r.w}-${r.l}` : ""; };
  const row = (ab, sc, lose, full) => `<div class="tc-row${lose ? " lose" : ""}">${dot(ab)}<b>${esc(ab)}</b>${scored ? `<span class="sc">${sc ?? "—"}</span>` : `<span class="rec">${rec(full)}</span>`}</div>`;
  let foot;
  if (g.final) { const t = bestScorer(g); foot = t ? `<div class="tc-foot tc-best">★ ${esc(t.name)} : ${t.pts} pts</div>` : '<div class="tc-foot tc-pend">Voir la feuille de match</div>'; }
  else if (g.live) foot = `<div class="tc-foot tc-live-info">${esc(g.liveLabel)}</div>`;
  else foot = `<div class="tc-foot tc-when">${time}${b ? tvChip(b) : ""}</div>`;
  return `<button class="tcard" data-game="${g.id}"><div class="tc-head">${stat}${scored ? `<span class="tc-right">${time}${b ? tvChip(b, false) : ""}</span>` : ""}</div>${row(g.away, g.a, g.final && g.a < g.h, g.raw.visitor_team.full_name)}${row(g.home, g.h, g.final && g.h < g.a, g.raw.home_team.full_name)}${foot}</button>`;
}
function showTicker() {
  const games = state.tickerMode === "results" ? [...state.windowGames.filter(g => g.live), ...lastNight()] : state.windowGames.filter(g => !g.final).sort((x, y) => effTs(x) - effTs(y)).slice(0, 14);
  $("#ticker-track").innerHTML = games.map(gameCard).join("") || '<div class="empty-state">Aucune rencontre à afficher.</div>';
  $$(".ticker-tab").forEach(b => b.classList.toggle("active", b.dataset.ticker === state.tickerMode));
  const tr = $("#ticker-track"), more = () => $(".ticker-shell").classList.toggle("no-arrows", tr.scrollWidth <= tr.clientWidth + 2);
  more(); setTimeout(more, 300);
}
window.addEventListener("resize", () => { const tr = $("#ticker-track"), sh = $(".ticker-shell"); if (tr && sh) sh.classList.toggle("no-arrows", tr.scrollWidth <= tr.clientWidth + 2); });
function showScores() {
  const g = lastNight();
  $("#home-scores").innerHTML = g.map(x => `<div class="score-row" data-game="${x.id}"><span class="score-team">${dot(x.away)} ${esc(x.away)}</span><span class="score-center">${x.a} – ${x.h}<small>FINAL</small></span><span class="score-team">${esc(x.home)} ${dot(x.home)}</span>${(() => { const t = bestScorer(x), b = broadcastFor(x); return t || b ? `<span class="score-extra">${t ? `★ ${esc(t.name)} : ${t.pts} pts` : ""}${b ? tvChip(b, false) : ""}</span>` : ""; })()}</div>`).join("") || '<div class="empty-state">Aucun résultat récent.</div>';
}
const PAY = "Statistiques individuelles momentanément indisponibles (clé Highlightly absente, refusée ou quota du jour atteint).";
const playedMin = r => r.min && r.min !== "00" && r.min !== "0" && r.min !== "00:00";
const fullName = p => `${p.first_name} ${p.last_name}`;

function showFrench() {
  const el = $("#french-performances");
  if (state.noStats) { el.innerHTML = `<div class="paywall">${PAY}</div>`; return; }
  if (!state.nightStats) { el.innerHTML = '<div class="loading">Chargement…</div>'; return; }
  const fr = state.nightStats.filter(r => playedMin(r) && FRENCH.includes(norm(fullName(r.player)))).sort((a, b) => b.pts - a.pts).slice(0, 6);
  el.innerHTML = fr.map(r => {
    const g = findGame(r.game && r.game.id); let sum = "";
    if (g) { const home = r.team.id === g.homeId, me = home ? g.h : g.a, op = home ? g.a : g.h; sum = `${me > op ? "Victoire" : "Défaite"} ${me}–${op} ${home ? "face à" : "à"} ${esc(home ? g.away : g.home)}`; }
    return `<article class="player-card"><div class="player-top"><span class="player-avatar">${esc(r.player.first_name[0] + r.player.last_name[0])}</span><b class="player-stat">${r.pts}</b></div><h3>${esc(fullName(r.player))} ${FLAG}</h3><p>${esc(r.team.abbreviation)} · ${r.pts} PTS · ${r.reb} REB · ${r.ast} PD</p><small>${sum}</small></article>`;
  }).join("") || '<div class="paywall">Aucun joueur français n\'a joué lors de la dernière nuit.</div>';
}
function showTop() {
  const el = $("#top-performances");
  if (state.noStats) { el.innerHTML = `<div class="paywall">${PAY}</div>`; return; }
  if (!state.nightStats) { el.innerHTML = '<div class="loading">Chargement…</div>'; return; }
  const top = [...state.nightStats].filter(playedMin).sort((a, b) => b.pts - a.pts).slice(0, 4);
  el.innerHTML = top.map((r, i) => { const g = findGame(r.game && r.game.id); return `<div class="top-item" data-game="${r.game ? r.game.id : ""}"><span class="top-rank">0${i + 1}</span><div><h3>${esc(fullName(r.player))}</h3><p>${g ? esc(g.away) + " · " + esc(g.home) : esc(r.team.abbreviation)}</p></div><b class="top-pts">${r.pts} PTS</b></div>`; }).join("") || '<div class="empty-state">Aucune donnée.</div>';
}
/* Carte « À la une » de l'accueil : le dernier article (identique au rendu serveur) */
function showFeature(n) {
  const card = $(".feature-card"); if (!n || !card || card.classList.contains("feature-art")) return;
  const big = String(n.img || "").replace(/\/500px-/, "/960px-").replace(/([?&]w=)500\b/, "$1960");
  const a = document.createElement("a"); a.className = "feature-card feature-art"; a.href = "/actu/" + n.slug;
  if (n.img) a.style.background = `linear-gradient(180deg,#0b122066 0%,#0b1220b3 45%,#0b1220f2 100%),url('${big}') ${n.imgPos || "50% 30%"}/cover no-repeat`;
  a.innerHTML = `<div class="feature-kicker">À LA UNE <span>✦</span></div><div class="feature-content"><span class="tag">${esc(n.cat)}</span><h2>${esc(n.title)}</h2><p>${esc(n.desc)}</p><span class="primary-button">Lire l’article <span>→</span></span></div>`;
  card.replaceWith(a);
}
async function showNews() {
  const box = $("#news-grid");
  try { const r = await fetch("/api/actu"); const all = await r.json(); showFeature(all[0]); const list = (all.length > 1 ? all.slice(1, 4) : all); box.innerHTML = list.map((n, i) => `<a class="news-card" href="/actu/${esc(n.slug)}"><div class="news-art${n.img ? " has-img" : ""}"${n.img ? ` style="background-image:url('${esc(n.img)}');background-position:${esc(n.imgPos || '50% 25%')}"` : ""}>${n.img ? "" : ["NBA", "FOCUS", "24/7"][i] || "NBA"}</div><div class="news-copy"><small>${esc(n.cat)}</small><h3>${esc(n.title)}</h3><p>${esc(n.desc)}</p></div></a>`).join(""); } catch (e) { box.innerHTML = ""; }
}

/* ---------- Feuille de match ---------- */
function sortRows(players, starters) {
  const st = p => starters.has(p.id) || starters.has(norm(p.name));
  const played = players.filter(p => p.min > 0);
  return [...played.filter(st), ...played.filter(p => !st(p)).sort((x, y) => y.min - x.min)].map(p => ({ ...p, starter: st(p) }));
}
const evalScore = p => (p.pts + p.reb + p.ast + p.stl + p.blk) - ((p.fga - p.fgm) + (p.fta - p.ftm) + p.tov);
const pctTxt = (m, a) => `${m}/${a} <span class="pc">(${a ? Math.round(100 * m / a) : 0}%)</span>`;
const pmCell = v => `<td class="${v > 0 ? "pm-pos" : v < 0 ? "pm-neg" : "dim"}">${v > 0 ? "+" : ""}${v}</td>`;
function teamTable(full, score, players, starters, ab, win) {
  const rows = sortRows(players, starters);
  const sum = k => rows.reduce((a, p) => a + p[k], 0);
  const lastStarter = rows.reduce((a, p, i) => p.starter ? i : a, -1);
  const body = rows.map((p, i) => `<tr data-i="${i}" class="${i === lastStarter && lastStarter < rows.length - 1 ? "starter-last" : ""}"><td class="bx-name">${esc(p.name)}${FRENCH.includes(norm(p.name)) ? FLAG : ""}</td><td class="dim">${Math.round(p.min)}</td><td class="strong">${pctTxt(p.fgm, p.fga)}</td><td class="strong">${p.tpm}/${p.tpa}</td><td class="strong">${p.ftm}/${p.fta}</td><td class="dim">${p.oreb}</td><td class="dim">${p.dreb}</td><td class="strong">${p.reb}</td><td class="strong">${p.ast}</td><td class="dim">${p.pf}</td><td class="strong">${p.stl}</td><td class="dim">${p.tov}</td><td class="strong">${p.blk}</td>${pmCell(p.pm)}<td class="col-pts">${p.pts}</td><td class="ev">${evalScore(p)}</td></tr>`).join("");
  const foot = `<tr class="box-total"><td>Total</td><td class="dim">-</td><td>${pctTxt(sum("fgm"), sum("fga"))}</td><td>${sum("tpm")}/${sum("tpa")}</td><td>${sum("ftm")}/${sum("fta")}</td><td class="dim">${sum("oreb")}</td><td class="dim">${sum("dreb")}</td><td>${sum("reb")}</td><td>${sum("ast")}</td><td class="dim">${sum("pf")}</td><td>${sum("stl")}</td><td class="dim">${sum("tov")}</td><td>${sum("blk")}</td><td class="dim">-</td><td class="col-pts">${sum("pts")}</td><td class="dim">-</td></tr>`;
  return `<section class="bx-team"><h3><span class="bx-badge" style="--c:${TEAM_COLOR[ab] || "#7a8699"}">${esc(ab)}</span><span class="bx-tn">${esc(full)}</span><span class="bx-ts${win ? " win" : ""}">/ ${score ?? "—"}</span></h3><div class="bx-card"><div class="table-wrap"><table class="box"><thead><tr><th>Joueurs</th><th>Min</th><th>Tirs</th><th>3pts</th><th>LF</th><th>O</th><th>D</th><th>T</th><th>Pd</th><th>Fte</th><th>Int</th><th>Bp</th><th>Ct</th><th>+/-</th><th class="col-pts">Pts</th><th class="ev">Éval</th></tr></thead><tbody>${body}${foot}</tbody></table></div></div></section>`;
}
function quarterTable(g, m) {
  const sc = (m.state && m.state.score) || {}, a = sc.awayTeam || [], h = sc.homeTeam || [];
  if (!a.length) return "";
  const head = a.map((_, i) => `<th>${i < 4 ? "QT" + (i + 1) : "PR" + (i > 4 ? i - 3 : "")}</th>`).join("");
  const row = (n, arr) => `<tr><td><b>${esc(n)}</b></td>${arr.map(v => `<td>${v}</td>`).join("")}<td class="bx-tot">${arr.reduce((x, y) => x + (+y || 0), 0)}</td></tr>`;
  return `<table class="bx-q"><thead><tr><th>Équipe</th>${head}<th class="bx-toth">TOT</th></tr></thead><tbody>${row(g.away, a)}${row(g.home, h)}</tbody></table>`;
}
function boxSummary(g, m, c) {
  const best = (c.box.home.players.concat(c.box.away.players)).filter(p => p.min > 0).sort((x, y) => y.pts - x.pts)[0];
  const side = (ab, full, sc, won) => `<span class="bx-side${won ? " won" : ""}">${dot(ab)}${esc(full)} <b>${sc ?? "—"}</b></span>`;
  return `<div class="bx-sum"><div class="bx-vs">${side(g.away, m.awayTeam.displayName || g.away, g.a, g.a > g.h)}<span class="bx-v">vs</span>${side(g.home, m.homeTeam.displayName || g.home, g.h, g.h > g.a)}</div>${quarterTable(g, m)}</div>${best ? `<p class="bx-best">★ ${esc(shortName(best.name))} : ${best.pts} pts</p>` : ""}`;
}
function boxFallback(g) {
  const r = g.raw || {}, full = t => (t && (t.full_name || t.name)) || "", n = (k, i) => r[k + "_q" + i];
  const qs = (k) => [1, 2, 3, 4].map(i => n(k, i)).concat([1, 2, 3].map(i => r[k + "_ot" + i]).filter(v => v != null && v !== 0));
  const a = qs("visitor"), h = qs("home"), hasQ = a.slice(0, 4).every(v => v != null) && h.slice(0, 4).every(v => v != null);
  const side = (ab, name, sc, won) => `<span class="bx-side${won ? " won" : ""}">${dot(ab)}${esc(name || ab)} <b>${sc ?? "—"}</b></span>`;
  const head = a.map((_, i) => `<th>${i < 4 ? "QT" + (i + 1) : "PR" + (i > 4 ? i - 3 : "")}</th>`).join("");
  const row = (nm, arr) => `<tr><td><b>${esc(nm)}</b></td>${arr.map(v => `<td>${v}</td>`).join("")}<td class="bx-tot">${arr.reduce((x, y) => x + (+y || 0), 0)}</td></tr>`;
  const q = hasQ ? `<table class="bx-q"><thead><tr><th>Équipe</th>${head}<th class="bx-toth">TOT</th></tr></thead><tbody>${row(g.away, a)}${row(g.home, h)}</tbody></table>` : "";
  return `<div class="bx-sum"><div class="bx-vs">${side(g.away, full(r.visitor_team), g.a, g.a > g.h)}<span class="bx-v">vs</span>${side(g.home, full(r.home_team), g.h, g.h > g.a)}</div>${q}</div>`;
}
async function openGame(id) {
  const g = findGame(id); if (!g) return;
  const note = $("#match-modal .modal-note"), wrap = $("#match-modal .table-wrap"), token = ++state.modalToken;
  $("#modal-title").textContent = `${g.final ? "Final" : g.live ? "En direct" : "À venir"} · ${g.away} – ${g.home} · ${fmtLong(g.date)}`;
  wrap.innerHTML = ""; note.textContent = "Chargement de la feuille de match…";
  $("#match-modal").showModal();
  if (!g.final && !g.live) { note.textContent = "Match à venir : la feuille de match sera disponible après la rencontre."; return; }
  try {
    const c = await getBox(g);
    if (token !== state.modalToken) return;
    if (!c) { wrap.innerHTML = boxFallback(g); note.textContent = "Les statistiques détaillées de ce match ne sont pas disponibles chez notre fournisseur. Le score final est affiché ci-dessus."; return; }
    const starters = await getStarters(g, c);
    if (token !== state.modalToken) return;
    const m = c.match;
    wrap.innerHTML = boxSummary(g, m, c) + teamTable(m.awayTeam.displayName || g.away, g.a, c.box.away.players, starters, g.away, g.a > g.h) + teamTable(m.homeTeam.displayName || g.home, g.h, c.box.home.players, starters, g.home, g.h > g.a);
    note.textContent = c.ready ? "" : "Feuille de match pas encore complète : les chiffres peuvent évoluer.";
  } catch (e) {
    if (token !== state.modalToken) return;
    note.textContent = e.status === 429 ? "Quota quotidien de l'API atteint, réessaie plus tard." : (e.status === 401 || e.status === 403) ? "Accès à l'API refusé : vérifie la clé HIGHLIGHTLY_KEY dans Cloudflare." : "Impossible de charger la feuille de match pour le moment.";
  }
}

/* ---------- Calendrier (par mois : charge uniquement le mois affiché) ---------- */
function seasonMonths() {
  const y = currentSeason(), out = [];
  for (let i = 0; i < 9; i++) { const d = new Date(Date.UTC(y, 9 + i, 1)); out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`); }
  return out;
}
const monthLabel = m => { const t = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(m + "-01T12:00:00Z")); return t.charAt(0).toUpperCase() + t.slice(1); };
function ensureCalendarControls() {
  if ($("#calendar-month")) return;
  const f = $("#calendar-filter"); if (!f) return;
  const months = seasonMonths(), now = ymd(new Date()).slice(0, 7), def = months.includes(now) ? now : months[0];
  f.insertAdjacentHTML("beforebegin", `<select id="calendar-month" class="select-control" aria-label="Choisir le mois">${months.map(m => `<option value="${m}"${m === def ? " selected" : ""}>${monthLabel(m)}</option>`).join("")}</select>`);
  $("#calendar-month").onchange = showCalendar;
}
async function monthGames(m) {
  const c = state.calMonths.get(m), cur = m === ymd(new Date()).slice(0, 7);
  if (c && Date.now() - c.t < (cur ? 5 : 60) * 60 * 1000) return c.games;
  const [y, mo] = m.split("-").map(Number), last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const raw = await fetchAll("games", { start_date: `${m}-01`, end_date: `${m}-${String(last).padStart(2, "0")}` }, 6);
  const games = raw.map(normGame).sort((a, b) => a.ts - b.ts);
  games.forEach(g => state.gameIndex.set(g.id, g));
  state.calMonths.set(m, { t: Date.now(), games });
  return games;
}
async function showCalendar() {
  ensureCalendarControls();
  const body = $("#calendar-body"), token = ++state.calToken;
  body.innerHTML = '<tr><td colspan="5" class="loading">Chargement du calendrier…</td></tr>';
  try {
    const games = await monthGames($("#calendar-month").value);
    if (token !== state.calToken) return;
    state.calGames = games; renderCalendar(); loadTops($("#calendar-month").value);
  } catch (e) { if (token === state.calToken) body.innerHTML = '<tr><td colspan="5" class="empty-state">Calendrier indisponible pour le moment.</td></tr>'; }
}
function topCell(g) {
  if (!g.final) return "—";
  const l = state.tops.get(norm(g.raw.home_team.full_name) + "|" + norm(g.raw.visitor_team.full_name)) || [];
  const t = l.find(x => Math.abs(Date.parse(x[0] + "T12:00:00Z") - g.ts) < 20 * 36e5);
  if (!t || !t[3]) return "—";
  const parts = String(t[3]).trim().split(/\s+/);
  return `${esc(parts[0][0])}. ${esc(parts.slice(1).join(" ") || parts[0])} <span class="muted">· ${t[4]} pts</span>`;
}
async function loadTops(m) {
  const c = state.topsLoaded.get(m);
  if (c && Date.now() - c < 5 * 60 * 1000) return;
  try {
    const r = await fetch("/api/tops?m=" + m); if (!r.ok) return;
    const d = await r.json();
    for (const x of d.tops || []) { const k = norm(x[1]) + "|" + norm(x[2]); const l = state.tops.get(k) || []; if (!l.some(y => y[0] === x[0])) l.push(x); state.tops.set(k, l); }
    state.topsLoaded.set(m, Date.now());
    const sel = $("#calendar-month"); if (sel && sel.value === m) renderCalendar();
    showTicker();
  } catch (e) { /* le meilleur marqueur reste affiché « — » */ }
}
function renderCalendar() {
  const filter = $("#calendar-filter").value; let games = state.calGames || [];
  if (filter === "played") games = games.filter(g => g.final);
  else if (filter === "upcoming") games = games.filter(g => !g.final);
  const rows = games.map(g => `<tr><td>${whenFr(g)}</td><td class="team-pair">${dot(g.away)}${esc(g.away)} <span class="muted">@</span> ${dot(g.home)}${esc(g.home)}</td><td>${g.final ? `${g.a} – ${g.h}` : g.live ? `${g.a} – ${g.h} <span class="live-label">${esc(g.liveLabel)}</span>` : '<span class="muted">À venir</span>'}</td><td>${topCell(g)}</td><td>${broadcastMarkup(g)}</td><td>${g.final ? `<button class="table-action" data-game="${g.id}">Feuille de match</button>` : "—"}</td></tr>`).join("");
  $("#calendar-body").innerHTML = rows || '<tr><td colspan="6" class="empty-state">Aucun match dans ce filtre pour ce mois.</td></tr>';
}

/* ---------- Équipes ---------- */
async function showTeams() {
  const grid = $("#team-grid");
  if (!state.teams) {
    grid.innerHTML = '<div class="loading">Chargement des équipes…</div>';
    try { await loadTeams(); } catch (e) { grid.innerHTML = '<div class="empty-state">Équipes indisponibles pour le moment.</div>'; return; }
  }
  renderTeams();
  hlStandings().then(renderTeams).catch(() => {});
  loadSeasonLeaders().then(renderTeams).catch(() => {});
}
function hlRecords() {
  const m = new Map();
  if (hlStandCache) for (const conf of ["East", "West"]) (hlStandCache.d[conf] || []).forEach((r, i) => m.set(norm(r.t.displayName || ""), { w: r.w, l: r.l, streak: r.streak, rank: i + 1 }));
  return m;
}
function frenchByTeam() {
  const m = new Map(), f = (state.sl && state.sl.d && state.sl.d.french) || [];
  f.forEach(p => { const k = norm(p.team || ""); if (!m.has(k)) m.set(k, []); const l = m.get(k); if (!l.some(n => norm(n) === norm(p.name))) l.push(p.name); });
  return m;
}
function renderTeams() {
  if (!state.teams) return;
  const q = norm($("#team-search").value), recs = hlRecords(), fr = frenchByTeam();
  $("#team-grid").innerHTML = state.teams.filter(t => norm([t.full_name, t.abbreviation, t.city, t.name, CONF[t.conference]].join(" ")).includes(q)).map(t => {
    const r = recs.get(norm(t.full_name)), k = r && r.rank, f = fr.get(norm(t.full_name)) || [];
    return `<article class="team-card" data-team="${t.id}" style="--tc:${TEAM_COLOR[t.abbreviation] || "#7a8699"}"><div class="tm-top"><div class="team-monogram">${esc(t.abbreviation)}</div><div class="tm-id"><h3>${esc(t.full_name)}</h3><p>Conférence ${CONF[t.conference] || ""}${k ? " · " + (k === 1 ? "1er" : k + "e") : ""}</p></div></div><div class="team-record"><span>${r ? `${r.w} V / ${r.l} D` : "— V / — D"}</span><span class="muted">Voir →</span></div>${f.length ? `<div class="tm-fr">${f.map(n => `<span>${esc(n)} ${FLAG}</span>`).join("")}</div>` : ""}</article>`;
  }).join("") || '<div class="empty-state">Aucune équipe trouvée.</div>';
}
const POS = { G: "Arrière", F: "Ailier", C: "Pivot" };
const posFr = p => p ? p.split("-").map(x => POS[x] || x).join(" / ") : "—";
const heightFr = h => { const m = /^(\d+)-(\d+)$/.exec(h || ""); if (!m) return "—"; return (Math.round((+m[1] * 12 + +m[2]) * 2.54) / 100).toFixed(2).replace(".", ",") + " m"; };
async function teamStarters(t) {
  const out = new Set();
  if (state.noStats) return out;
  try {
    let g = [...state.windowGames].reverse().find(x => x.final && (x.homeId === t.id || x.awayId === t.id));
    if (!g) {
      const r = await nba("games", { "team_ids[]": t.id, start_date: ymd(addDays(-14)), end_date: ymd(new Date()), per_page: 20 });
      g = (r.data || []).map(normGame).filter(x => x.final).sort((a, b) => b.ts - a.ts)[0];
      if (g) state.gameIndex.set(g.id, g);
    }
    if (!g) return out;
    const m = await hlMatch(g); if (!m) return out;
    const l = await hl("lineups/" + m.id, {}, Date.now() - g.ts > OLD_MS);
    const side = g.homeId === t.id ? l.home : l.away;
    for (const p of (side && side.lineup) || []) if (p.isStarter) out.add(norm(p.player || ""));
  } catch (e) { /* cinq majeur indisponible : l'effectif s'affiche sans */ }
  return out;
}
const COACH = { ATL:"Quin Snyder", BOS:"Joe Mazzulla", BKN:"Jordi Fernández", CHA:"Charles Lee", CHI:"Tiago Splitter", CLE:"Kenny Atkinson", DAL:"Dusty May", DEN:"David Adelman", DET:"J. B. Bickerstaff", GSW:"Steve Kerr", HOU:"Ime Udoka", IND:"Rick Carlisle", LAC:"Tyronn Lue", LAL:"JJ Redick", MEM:"Tuomas Iisalo", MIA:"Erik Spoelstra", MIL:"Taylor Jenkins", MIN:"Chris Finch", NOP:"Jamahl Mosley", NYK:"Mike Brown", OKC:"Mark Daigneault", ORL:"Sean Sweeney", PHI:"Nick Nurse", PHX:"Jordan Ott", POR:"Micah Nori", SAC:"Doug Christie", SAS:"Mitch Johnson", TOR:"Darko Rajaković", UTA:"Will Hardy", WAS:"Brian Keefe" };
// Années de fin de saison des titres NBA (inclut ceux de la franchise sous ses anciens noms : Hawks/St. Louis, Warriors/Philadelphie, Lakers/Minneapolis, Thunder/Seattle, Kings/Rochester, 76ers/Syracuse, Wizards/Bullets)
const TITLES = { ATL:[1958], BOS:[1957,1959,1960,1961,1962,1963,1964,1965,1966,1968,1969,1974,1976,1981,1984,1986,2008,2024], CHI:[1991,1992,1993,1996,1997,1998], CLE:[2016], DAL:[2011], DEN:[2023], DET:[1989,1990,2004], GSW:[1947,1956,1975,2015,2017,2018,2022], HOU:[1994,1995], LAL:[1949,1950,1952,1953,1954,1972,1980,1982,1985,1987,1988,2000,2001,2002,2009,2010,2020], MIA:[2006,2012,2013], MIL:[1971,2021], NYK:[1970,1973,2026], OKC:[1979,2025], PHI:[1955,1967,1983], POR:[1977], SAC:[1951], SAS:[1999,2003,2005,2007,2014], TOR:[2019], WAS:[1978] };
async function openTeam(id) {
  const t = state.teams && state.teams.find(x => x.id === +id); if (!t) return;
  state.activeTeam = t.id;
  const det = $("#team-detail"); $("#team-modal").showModal();
  const r = hlRecords().get(norm(t.full_name)), ab = t.abbreviation, ti = TITLES[ab] || [];
  const card = (k, v, s) => `<div class="tm-info"><span class="tm-k">${k}</span><b>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  det.innerHTML = `<div class="team-detail-head"><div><p class="eyebrow">FRANCHISE NBA · ${(CONF[t.conference] || "").toUpperCase()}</p><h2>${dot(ab)} ${esc(t.full_name)}</h2></div></div>
<div class="tm-info-grid">${card("Bilan de la saison", r ? `${r.w} V – ${r.l} D` : "—", r ? `Série en cours : ${esc(r.streak)}` : "Bilan indisponible")}${card("Entraîneur", esc(COACH[ab] || "—"), "Head coach actuel")}${card(`Titres NBA${ti.length ? ` (${ti.length})` : ""}`, ti.length ? `🏆 ${ti.length}` : "Aucun", ti.length ? ti.map(y => `${y - 1}-${String(y).slice(2)}`).join(" · ") : "Jamais champion NBA")}</div>
<h3 class="tm-h3">Effectif actuel</h3><div id="roster" class="loading">Chargement de l'effectif…</div>`;
  try {
    const [raw, sl, starters] = await Promise.all([fetchAll("players", { "team_ids[]": t.id }, 3), loadSeasonLeaders(), teamStarters(t)]);
    if (state.activeTeam !== t.id) return;
    const info = new Map(raw.map(p => [norm(fullName(p)), p]));
    const mine = ((sl && sl.roster) || []).filter(x => norm(x[1]) === norm(t.full_name) || norm(x[1]).endsWith(norm(t.name || "~")));
    let rows, note;
    if (mine.length >= 5) {
      const isSt = x => starters.has(norm(x[0]));
      mine.sort((a, b) => (isSt(b) - isSt(a)) || b[2] - a[2] || b[3] - a[3]);
      const lastSt = mine.reduce((acc, x, i) => isSt(x) ? i : acc, -1);
      rows = mine.map((x, i) => { const p = info.get(norm(x[0])) || {}; return `<tr class="${isSt(x) ? "starter" : ""}${i === lastSt && lastSt < mine.length - 1 ? " starter-last" : ""}"><td><span class="pl-link" data-pname="${esc(x[0])}" role="button" tabindex="0">${esc(x[0])}</span>${p.country === "France" || FRENCH.some(f => norm(f) === norm(x[0])) ? FLAG : ""}</td><td>${esc(p.jersey_number || "—")}</td><td>${esc(posFr(p.position))}</td><td>${heightFr(p.height)}</td><td>${x[2]}</td><td><b>${x[3]}</b></td><td>${x[4]}</td><td>${x[5]}</td></tr>`; }).join("");
      note = (starters.size ? "Les cinq premiers joueurs forment le cinq majeur du dernier match. " : "") + "Joueurs ayant disputé au moins un match avec l'équipe cette saison. Moyennes par match.";
    } else {
      const y = currentSeason() - 12;
      const list = raw.filter(p => (p.first_name || p.last_name) && p.jersey_number && Number(p.draft_year) >= y).sort((a, b) => a.last_name.localeCompare(b.last_name));
      rows = list.map(p => `<tr><td>${esc(fullName(p))}${p.country === "France" ? FLAG : ""}</td><td>${esc(p.jersey_number)}</td><td>${esc(posFr(p.position))}</td><td>${heightFr(p.height)}</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>`).join("");
      note = "Effectif provisoire : les statistiques de la saison sont en cours de calcul.";
    }
    $("#roster").outerHTML = `<div class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>Joueur</th><th>N°</th><th>Poste</th><th>Taille</th><th>MJ</th><th>PTS</th><th>REB</th><th>PD</th></tr></thead><tbody>${rows || '<tr><td colspan="8" class="empty-state">Effectif indisponible.</td></tr>'}</tbody></table></div></div><p class="section-subtitle">${note}</p>`;
  } catch (e) { if (state.activeTeam === t.id) $("#roster").textContent = "Effectif indisponible pour le moment."; }
}

/* ---------- Joueurs ---------- */
state.plSort = { k: 3, dir: -1 }; state.plLimit = 100; state.plToken = 0;
const teamAbbr = full => { const t = state.teams && state.teams.find(x => norm(x.full_name) === norm(full || "")); return t ? t.abbreviation : (full || "—"); };
async function showPlayers() {
  const body = $("#player-body");
  if (!state.sl || !state.sl.d) body.innerHTML = '<tr><td colspan="8" class="loading">Chargement des joueurs…</td></tr>';
  try { if (!state.teams) await loadTeams(); } catch (e) {}
  const d = await loadSeasonLeaders();
  if (!d || !d.roster || !d.roster.length) { body.innerHTML = '<tr><td colspan="8" class="empty-state">Statistiques des joueurs en cours de calcul, reviens dans quelques instants.</td></tr>'; return; }
  state.plRows = d.roster.map((r, i) => ({ i, r, ab: teamAbbr(r[1]) }));
  renderPlayers();
}
/* Ouvre la fiche d'un joueur à partir de son nom (pages Statistiques et Équipes) */
async function openPlayerByName(name) {
  try {
    if (!state.plRows) { try { if (!state.teams) await loadTeams(); } catch (e) {} const d = await loadSeasonLeaders(); if (d && d.roster) state.plRows = d.roster.map((r, i) => ({ i, r, ab: teamAbbr(r[1]) })); }
    const x = (state.plRows || []).find(p => norm(p.r[0]) === norm(name)); if (x) openPlayer(x.i);
  } catch (e) {}
}
document.addEventListener("click", e => { const el = e.target.closest("[data-pname]"); if (el) { e.preventDefault(); openPlayerByName(el.dataset.pname); } });
function renderPlayers() {
  const rows = state.plRows || []; if (!rows.length) return;
  const q = norm($("#player-search").value.trim()), { k, dir } = state.plSort;
  let list = q ? rows.filter(x => norm(x.r[0]).includes(q) || norm(x.r[1]).includes(q) || norm(x.ab).includes(q)) : rows.slice();
  list.sort((x, y) => { const a = k === 1 ? x.ab : x.r[k], b = k === 1 ? y.ab : y.r[k]; return (typeof a === "string" ? a.localeCompare(b) : a - b) * dir || y.r[3] - x.r[3]; });
  const shown = list.slice(0, state.plLimit);
  $("#player-body").innerHTML = shown.map(({ i, r, ab }) => `<tr class="pl-row" data-pl="${i}" tabindex="0"><td><b>${esc(r[0])}</b>${FRENCH.some(f => norm(f) === norm(r[0])) ? FLAG : ""}</td><td>${dot(ab)} ${esc(ab)}</td><td>${r[2]}</td><td><b>${r[3]}</b></td><td>${r[4]}</td><td>${r[5]}</td><td>${r[6] ?? "—"}</td><td>${r[7] ?? "—"}</td></tr>`).join("") + (list.length > shown.length ? `<tr><td colspan="8" class="more-cell"><button class="outline-button" id="pl-more">Afficher plus (${list.length - shown.length})</button></td></tr>` : "") || '<tr><td colspan="8" class="empty-state">Aucun joueur trouvé.</td></tr>';
  const m = $("#pl-more"); if (m) m.onclick = () => { state.plLimit += 100; renderPlayers(); };
  $("#player-note").textContent = `${rows.length} joueur${rows.length > 1 ? "s" : ""} ayant disputé au moins un match cette saison. Moyennes par match. L'historique des saisons précédentes sera ajouté ensuite.`;
}
const seasonLbl = s => `${s - 1}-${String(s).slice(2)}`;
const f1 = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toFixed(d);
const pc = (m, a) => a > 0 ? f1(m / a * 100) : "—";
function careerRow(lbl, tm, r) {
  const g = r.g || 1, av = v => f1(v / g);
  return `<tr><td>${lbl}</td><td>${tm}</td><td>${r.g}</td><td>${av(r.min)}</td><td>${pc(r.fgm, r.fga)}</td><td>${pc(r.tpm, r.tpa)}</td><td>${pc(r.ftm, r.fta)}</td><td>${av(r.or)}</td><td>${av(r.dr)}</td><td>${av(r.tr)}</td><td>${av(r.ast)}</td><td>${av(r.pf)}</td><td>${av(r.stl)}</td><td>${av(r.tov)}</td><td>${av(r.blk)}</td><td class="pts-col">${av(r.pts)}</td></tr>`;
}
const CAREER_HEAD = '<thead><tr><th>Saison</th><th>Équipe</th><th>MJ</th><th>Min</th><th>Tirs %</th><th>3 pts %</th><th>LF %</th><th>Off</th><th>Déf</th><th>Tot</th><th>PD</th><th>Fte</th><th>Int</th><th>BP</th><th>CT</th><th>PTS</th></tr></thead>';
const lbKg = w => w ? Math.round(Number(w) * 0.4536) + " kg" : "—";
async function playerBio(name) {
  try {
    const parts = name.trim().split(/\s+/), last = parts.slice(1).join(" ") || parts[0];
    const d = await nba("players", { search: last, per_page: 25 });
    return (d.data || []).find(p => norm(fullName(p)) === norm(name)) || null;
  } catch (e) { return null; }
}
function playerCard(r, ab, bio, seasons) {
  const g = r[2];
  const fr = FRENCH.some(f => norm(f) === norm(r[0]));
  const sub = [r[1], bio && posFr(bio.position) !== "—" ? posFr(bio.position) : "", bio && bio.country ? (bio.country === "France" ? "France" : bio.country) : ""].filter(Boolean).map(esc).join(" · ");
  const b = (l, v) => `<li><span>${l}</span>${esc(v)}</li>`;
  const head = `<div class="pl-head panel"><div class="team-monogram pl-num">${bio && bio.jersey_number ? "#" + esc(bio.jersey_number) : esc(ab || "")}</div><div><h3 class="pl-name">${esc(r[0])}${fr ? FLAG : ""}</h3><p class="section-subtitle">${sub}</p><ul class="pl-bio">${bio ? b("Taille", heightFr(bio.height)) + b("Poids", lbKg(bio.weight)) : ""}${b("Matchs joués", g)}</ul></div></div>`;
  const t = (v, l) => `<div class="pl-stat"><b>${v}</b><span>${l}</span></div>`;
  const pct = v => v == null ? "—" : f1(v) + " %";
  const tiles = [t(r[3], "Points"), t(r[4], "Rebonds"), t(r[5], "Passes"), t(r[6], "Interceptions"), t(r[7], "Contres"), ...(r[8] != null ? [t(r[8], "Minutes"), t(pct(r[9]), "Tirs"), t(pct(r[10]), "3 points"), t(pct(r[11]), "Lancers francs")] : [])].join("");
  return head + `<h3 class="pl-h2">Moyennes de la saison 2026-27</h3><div class="pl-stats">${tiles}</div>${r[8] == null ? '<p class="section-subtitle">Minutes et pourcentages de tirs en cours de calcul.</p>' : ""}`;
}
async function openPlayer(i) {
  const x = (state.plRows || []).find(p => p.i === i); if (!x) return; const r = x.r, token = ++state.plToken;
  $("#player-title").innerHTML = esc(r[0]) + (FRENCH.some(f => norm(f) === norm(r[0])) ? FLAG : "");
  $("#player-eyebrow").textContent = `${r[1] || ""}`.toUpperCase();
  const quick = `<div class="table-wrap"><table>${CAREER_HEAD.replace(/<th>Tirs %.*?<th>Tot<\/th>/, "<th>—</th>")}</table></div>`;
  $("#player-body-modal").innerHTML = '<div class="loading">Chargement des statistiques…</div>';
  $("#player-modal").showModal();
  let d = null, err = "";
  const bioP = playerBio(r[0]);
  try { const res = await fetch("/api/player?name=" + encodeURIComponent(r[0])); d = await res.json(); if (!res.ok) { err = d.error || "api"; d = null; } } catch (e) { err = "api"; }
  const bio = await bioP;
  if (token !== state.plToken) return;
  if (d && d.seasons && d.seasons.length) {
    const tot = d.seasons.reduce((a, s) => { for (const k of ["g", "min", "fgm", "fga", "tpm", "tpa", "ftm", "fta", "or", "dr", "tr", "ast", "tov", "pf", "stl", "blk", "pts"]) a[k] = (a[k] || 0) + s[k]; return a; }, {});
    const rows = d.seasons.map(s => careerRow(seasonLbl(s.s), s.tm.map(t => dot(t) + " " + esc(t)).join(" / "), s)).join("");
    $("#player-body-modal").innerHTML = playerCard(r, x.ab, bio, d.seasons) + `<h3 class="pl-h2">Détail par saison</h3><div class="table-wrap"><table class="career">${CAREER_HEAD}<tbody>${rows}${careerRow("<b>Total</b>", "", tot).replace("<tr>", '<tr class="career-total">')}</tbody></table></div><p class="section-subtitle">Moyennes par match en saison régulière, depuis 2021-22 (données Highlightly)${d.stale ? " · données enregistrées, actualisation momentanément indisponible" : ""}. Les fiches sont enregistrées sur le site et rafraîchies une fois par semaine.</p>`;
  } else {
    const msg = err === "quota" ? "L'historique de ce joueur n'a pas encore été enregistré et le quota du jour est atteint : réessaie demain." : "Historique indisponible pour le moment.";
    $("#player-body-modal").innerHTML = `<div class="table-wrap"><table><thead><tr><th>Saison</th><th>Équipe</th><th>MJ</th><th>PTS</th><th>REB</th><th>PD</th><th>INT</th><th>CT</th></tr></thead><tbody><tr><td>2026-27</td><td>${dot(x.ab)} ${esc(x.ab)}</td><td>${r[2]}</td><td><b>${r[3]}</b></td><td>${r[4]}</td><td>${r[5]}</td><td>${r[6] ?? "—"}</td><td>${r[7] ?? "—"}</td></tr></tbody></table></div><p class="section-subtitle">${msg}</p>`;
  }
}
/* Joueurs blessés (ESPN via /api/injuries, mis à jour toutes les 6 h) : équipe et moyennes de la saison issues des statistiques du site */
const frDate = iso => { const d = iso && new Date(iso + "T12:00:00Z"); return d && !isNaN(d) ? d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" }) : ""; };
async function showInjuries() {
  const body = $("#inj-body");
  if (!state.inj) body.innerHTML = '<tr><td colspan="8" class="loading">Chargement des blessés…</td></tr>';
  try { if (!state.teams) await loadTeams(); } catch (e) {}
  if (!state.plRows) { try { const d = await loadSeasonLeaders(); if (d && d.roster) state.plRows = d.roster.map((r, i) => ({ i, r, ab: teamAbbr(r[1]) })); } catch (e) {} }
  if (!state.inj) { try { const r = await fetch("/api/injuries"); state.inj = r.ok ? await r.json() : { rows: [], err: 1 }; } catch (e) { state.inj = { rows: [], err: 1 }; } }
  renderInjuries();
}
state.injSort = { k: "pts", dir: -1 };
function renderInjuries() {
  const d = state.inj || { rows: [] }, q = norm($("#player-search").value.trim());
  const stats = new Map((state.plRows || []).map(x => [norm(x.r[0]), x]));
  let list = d.rows.map(x => { const m = stats.get(norm(x.n)); return { x, m, ab: m ? m.ab : (teamAbbr(x.tm) || x.ab) }; });
  if (q) list = list.filter(o => norm(o.x.n).includes(q) || norm(o.x.tm).includes(q) || norm(o.ab).includes(q));
  const { k, dir } = state.injSort, pt = o => (o.m ? o.m.r[3] : -1);
  const val = { n: o => o.x.n, tm: o => o.ab, pts: pt, reb: o => (o.m ? o.m.r[4] : -1), ast: o => (o.m ? o.m.r[5] : -1), st: o => o.x.r, rd: o => o.x.rd || "9999" }[k];
  list.sort((a, b) => { const u = val(a), v = val(b); return (typeof u === "string" ? u.localeCompare(v) : u - v) * dir || pt(b) - pt(a) || a.x.n.localeCompare(b.x.n); });
  $$("#inj-table th[data-k]").forEach(th => th.classList.toggle("sorted", th.dataset.k === k));
  const f = v => (v == null ? "—" : f1(v));
  $("#inj-body").innerHTML = list.map(({ x, m, ab }) => `<tr class="pl-row"${m ? ` data-inj="${esc(x.n)}" tabindex="0"` : ""}><td><b>${esc(x.n)}</b>${x.pos ? ` <span class="muted">${esc(x.pos)}</span>` : ""}</td><td>${dot(ab)} ${esc(ab)}</td><td>${m ? `<b>${f(m.r[3])}</b>` : "—"}</td><td>${m ? f(m.r[4]) : "—"}</td><td>${m ? f(m.r[5]) : "—"}</td><td>${esc(x.ty)}</td><td><span class="inj-st inj-${x.r}">${esc(x.st)}</span></td><td>${x.rd ? esc(frDate(x.rd)) : '<span class="muted">Non communiquée</span>'}</td></tr>`).join("") || `<tr><td colspan="8" class="empty-state">${d.err ? "Liste des blessés momentanément indisponible, réessaie dans quelques instants." : "Aucun joueur trouvé."}</td></tr>`;
  $("#player-note").textContent = `${d.rows.length} joueur${d.rows.length > 1 ? "s" : ""} sur la liste des blessés. Moyennes par match de la saison. Source : ESPN, mise à jour toutes les 6 heures${d.t ? " (dernière : " + new Date(d.t).toLocaleString("fr-FR", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + ")" : ""}. Les dates de retour sont des estimations, souvent non communiquées.`;
}
/* Hall of Fame : moyennes de carrière (saison régulière), figées */
async function showHof() {
  if (!state.hof) { try { const r = await fetch("/hof.json"); state.hof = await r.json(); } catch (e) { state.hof = []; } }
  renderHof();
}
state.hofSort = { k: "pts", dir: -1 };
function renderHof() {
  const q = norm($("#player-search").value.trim()), { k, dir } = state.hofSort;
  const list = (state.hof || []).filter(p => !q || norm(p.n).includes(q) || norm(p.tm).includes(q));
  list.sort((a, b) => (typeof a[k] === "string" ? a[k].localeCompare(b[k]) : a[k] - b[k]) * dir || b.pts - a.pts);
  $("#hof-body").innerHTML = list.map(p => `<tr class="pl-row" data-hof="${esc(p.n)}" tabindex="0"><td><b>${esc(p.n)}</b></td><td>${esc(p.y)}</td><td class="muted">${esc(p.tm)}</td><td>${p.g}</td><td><b>${p.pts.toFixed(1)}</b></td><td>${p.reb.toFixed(1)}</td><td>${p.ast.toFixed(1)}</td><td>${p.t ? "🏆 " + p.t : "—"}</td><td>${p.hof}</td></tr>`).join("") || '<tr><td colspan="9" class="empty-state">Aucun joueur trouvé.</td></tr>';
  $("#player-note").textContent = "Moyennes de carrière en saison régulière, figées (joueurs retraités). Statistiques de référence : NBA.com et Basketball-Reference.";
}
function openHof(name) {
  const p = (state.hof || []).find(x => x.n === name); if (!p) return;
  $("#player-title").textContent = p.n; $("#player-eyebrow").textContent = `HALL OF FAME · ${p.hof}`;
  $("#player-body-modal").innerHTML = `<div class="pl-stats"><div class="pl-stat"><b>${p.pts.toFixed(1)}</b><span>Points</span></div><div class="pl-stat"><b>${p.reb.toFixed(1)}</b><span>Rebonds</span></div><div class="pl-stat"><b>${p.ast.toFixed(1)}</b><span>Passes</span></div><div class="pl-stat"><b>${p.g}</b><span>Matchs</span></div><div class="pl-stat"><b>${p.t || 0}</b><span>Titres NBA</span></div></div><p class="section-subtitle">${esc(p.y)} · ${esc(p.tm)} · Intronisé au Hall of Fame en ${p.hof}. Moyennes de carrière en saison régulière.</p>`;
  $("#player-modal").showModal();
}

/* ---------- Statistiques ---------- */
function ensureStatsToggle() {
  if ($("#stats-toggle")) return;
  const pill = $("#page-stats .edition-pill"); if (!pill) return;
  pill.insertAdjacentHTML("afterend", '<div id="stats-toggle" class="seg"><button data-mode="season">Saison</button><button data-mode="night">La nuit</button></div>');
  $("#stats-toggle").addEventListener("click", e => { const b = e.target.closest("button[data-mode]"); if (!b) return; state.statsMode = b.dataset.mode; state.statsModeSet = true; showLeaders(); });
}
async function loadSeasonLeaders() {
  if (state.sl && Date.now() - state.sl.t < 5 * 60 * 1000) return state.sl.d;
  let d = null;
  try { const r = await fetch("/api/leaders"); if (r.ok) d = await r.json(); } catch (e) { d = null; }
  state.sl = { t: Date.now(), d };
  return d;
}
const LEAD_CATS = [["Scoreurs", "PTS", "pts"], ["Passeurs", "PDS", "ast"], ["Rebondeurs", "REB", "reb"], ["Contreurs", "CTR", "blk"], ["Interceptions", "INT", "stl"]];
async function showLeaders() {
  ensureStatsToggle();
  const el = $("#leaders-grid"), sub = $("#page-stats .section-subtitle");
  if (!state.sl) el.innerHTML = '<div class="loading">Chargement…</div>';
  const sl = await loadSeasonLeaders();
  const seasonOk = !!(sl && sl.leaders && sl.gamesCounted > 0);
  if (!seasonOk) state.statsMode = "night"; else if (!state.statsModeSet) state.statsMode = "season";
  const tg = $("#stats-toggle");
  if (tg) { $$("button", tg).forEach(b => b.classList.toggle("active", b.dataset.mode === state.statsMode)); tg.hidden = !seasonOk; }
  if (state.statsMode === "season") {
    const abbrOf = n => { const t = state.teams && state.teams.find(x => norm(x.full_name) === norm(n || "")); return t ? t.abbreviation : (n || ""); };
    if (sub) sub.textContent = `Moyennes par match · saison ${sl.season - 1}-${String(sl.season).slice(2)} · minimum ${sl.minGames} matchs joués` + (sl.through ? ` · à jour jusqu'au ${fmtLong(sl.through)}` : "") + (sl.cleanup ? ` · correction en cours (${sl.cleanup} match(s) de présaison à retirer)` : "") + (sl.abandoned ? ` · ${sl.abandoned} match(s) en attente d'une feuille complète` : "") + (sl.gamesCounted < sl.gamesTotal ? ` · calcul en cours (${sl.gamesCounted} matchs sur ${sl.gamesTotal})` : "");
    el.innerHTML = LEAD_CATS.map(([name, abbr, k]) => `<article class="leader-card"><h2>${name} <span class="muted">(${abbr})</span></h2>${(sl.leaders[k] || []).map((r, i) => `<div class="leader-row"><span class="muted">${i + 1}</span><span><span class="pl-link" data-pname="${esc(r.name)}" role="button" tabindex="0">${esc(r.name)}</span> <span class="muted">${esc(abbrOf(r.team))}</span></span><b>${r.v.toFixed(1)}</b></div>`).join("")}</article>`).join("");
    return;
  }
  if (state.noStats) { el.innerHTML = `<div class="paywall">Statistiques momentanément indisponibles (clé Highlightly absente, refusée ou quota du jour atteint).</div>`; return; }
  if (!state.nightStats) { el.innerHTML = '<div class="loading">Chargement…</div>'; return; }
  if (sub) sub.textContent = "Les cinq meilleurs de la dernière nuit dans chaque catégorie.";
  const rows = state.nightStats.filter(playedMin);
  el.innerHTML = LEAD_CATS.map(([name, abbr, k]) => `<article class="leader-card"><h2>${name} <span class="muted">(${abbr})</span></h2>${[...rows].sort((a, b) => b[k] - a[k]).slice(0, 5).map((r, i) => `<div class="leader-row"><span class="muted">${i + 1}</span><span><span class="pl-link" data-pname="${esc(fullName(r.player))}" role="button" tabindex="0">${esc(fullName(r.player))}</span> <span class="muted">${esc(r.team.abbreviation)}</span></span><b>${r[k]}</b></div>`).join("")}</article>`).join("");
}

/* ---------- Classement (Highlightly, avec repli sur le calcul BallDontLie) ---------- */
const stv = (row, name) => { const s = (row.statistics || []).find(x => x.displayName === name); return s ? s.value : undefined; };
const streakFr = v => { const m = /^([WL])(\d+)$/i.exec(String(v || "")); return m ? m[2] + (m[1].toUpperCase() === "W" ? "V" : "D") : "—"; };
let hlStandCache = null;
async function hlStandings() {
  if (hlStandCache && Date.now() - hlStandCache.t < 10 * 60 * 1000) return hlStandCache.d;
  const r = await hl("standings", { leagueType: "NBA", year: currentSeason() + 1, limit: 20 });
  const out = {};
  for (const [conf, abbr] of [["East", "EAST"], ["West", "WEST"]]) {
    const cands = (r.data || []).filter(x => String(x.abbreviation).toUpperCase() === abbr);
    const item = cands.find(x => /regular/i.test(x.seasonType || "")) || cands[0];
    if (!item || !(item.data || []).length) return null;
    out[conf] = item.data.map(row => {
      const l = Number(stv(row, "Losses")) || 0, pct = parseFloat(stv(row, "Win Percentage")) || 0;
      let w = stv(row, "Wins");
      w = w !== undefined ? Number(w) : (pct > 0 && pct < 1 ? Math.round(pct * l / (1 - pct)) : 0);
      return { t: row.team, w, l, pct, pos: Number(stv(row, "Position")) || 99, streak: streakFr(stv(row, "Streak")) };
    }).sort((a, b) => a.pos - b.pos || b.pct - a.pct);
  }
  hlStandCache = { t: Date.now(), d: out };
  return out;
}
/* Données de classement unifiées : Highlightly, avec repli sur le calcul BallDontLie */
async function standingsData(allowHeavy) {
  let hs = null;
  try { hs = await hlStandings(); } catch (e) { hs = null; }
  try { await loadTeams(); } catch (e) {}
  const byName = n => state.teams && state.teams.find(x => norm(x.full_name) === norm(n || ""));
  if (hs) {
    const out = {};
    for (const conf of ["East", "West"]) out[conf] = hs[conf].map(r => { const b = byName(r.t.displayName); return { abbr: b ? b.abbreviation : r.t.abbreviation, name: (b && b.name) || r.t.name || r.t.displayName, w: r.w, l: r.l, pct: r.pct, streak: r.streak }; });
    return out;
  }
  if (!allowHeavy && !state.season) return null;
  await ensureSeason();
  const out = {};
  for (const conf of ["East", "West"]) out[conf] = standingsFor(state.season.records, conf).map(r => ({ abbr: r.t.abbreviation, name: r.t.name, w: r.w, l: r.l, pct: r.w / Math.max(1, r.w + r.l), streak: r.streak }));
  return out;
}
const rkClass = n => n <= 6 ? "g" : n <= 10 ? "o" : "n";
const pctFr = p => (p * 100).toFixed(1).replace(".", ",") + "%";
let homeConf = "West";
async function showHomeStandings() {
  const el = $("#home-standings"); if (!el) return;
  let d = null; try { d = await standingsData(false); } catch (e) { d = null; }
  if (!d) { el.innerHTML = '<div class="empty-state">Classement indisponible pour le moment.</div>'; return; }
  el.innerHTML = (d[homeConf] || []).map((r, i) => `<div class="st-row${i === 5 || i === 9 ? " cut" : ""}"><span class="rk ${rkClass(i + 1)}">${i + 1}</span><span class="st-team">${dot(r.abbr)}<b>${esc(r.abbr)}</b><em>${esc(r.name)}</em></span><span class="st-rec">${r.w}-${r.l}</span><span class="st-pct">${pctFr(r.pct)}</span></div>`).join("");
}
async function showStandings() {
  const loading = '<tr><td colspan="6" class="loading">Chargement du classement…<span class="season-progress"></span></td></tr>';
  if (!hlStandCache && !state.season) { $("#east-body").innerHTML = loading; $("#west-body").innerHTML = loading; }
  let d = null; try { d = await standingsData(true); } catch (e) { d = null; }
  if (!d) { const m = '<tr><td colspan="6" class="empty-state">Classement indisponible pour le moment.</td></tr>'; $("#east-body").innerHTML = m; $("#west-body").innerHTML = m; return; }
  for (const [conf, id] of [["East", "#east-body"], ["West", "#west-body"]]) {
    $(id).innerHTML = d[conf].map((r, i) => `<tr class="${i === 5 || i === 9 ? "cut" : ""}"><td class="rk-cell"><span class="rk ${rkClass(i + 1)}">${i + 1}</span></td><td class="team-pair">${dot(r.abbr)}${esc(r.abbr)} <span class="muted">${esc(r.name)}</span></td><td>${r.w}</td><td>${r.l}</td><td>${pctFr(r.pct)}</td><td class="${/V$/.test(r.streak) ? "streak-win" : /D$/.test(r.streak) ? "streak-loss" : ""}">${r.streak}</td></tr>`).join("") || '<tr><td colspan="6" class="empty-state">Aucun match joué pour le moment.</td></tr>';
  }
}

/* ---------- Playoffs ---------- */
function buildSeries(games, year) {
  const map = new Map();
  games.filter(g => g.final).forEach(g => {
    const key = [g.homeId, g.awayId].sort((a, b) => a - b).join("-");
    if (!map.has(key)) map.set(key, { key, teams: { [g.homeId]: g.raw.home_team, [g.awayId]: g.raw.visitor_team }, wins: { [g.homeId]: 0, [g.awayId]: 0 }, games: [] });
    const s = map.get(key); s.wins[g.h > g.a ? g.homeId : g.awayId]++; s.games.push(g);
  });
  let list = [...map.values()].map(s => {
    s.games.sort((a, b) => a.ts - b.ts); s.start = s.games[0].ts;
    s.ids = Object.keys(s.wins).map(Number); s.max = Math.max(...s.ids.map(i => s.wins[i]));
    return s;
  }).filter(s => s.max >= (year <= 1983 ? 2 : 3)).sort((a, b) => a.start - b.start); // écarte les matchs de play-in isolés
  const last = new Map();
  list.forEach(s => {
    s.round = Math.min(4, 1 + Math.max(0, ...s.ids.map(i => last.get(i) || 0)));
    s.ids.forEach(i => last.set(i, s.round));
  });
  list.forEach(s => {
    const needed = s.round === 1 && year <= 1983 ? 2 : (s.round === 1 && year <= 2002) ? 3 : 4;
    s.ids.sort((a, b) => s.wins[b] - s.wins[a]);
    s.winnerId = s.wins[s.ids[0]] >= needed && s.wins[s.ids[0]] > s.wins[s.ids[1]] ? s.ids[0] : null;
  });
  return list;
}
const ROUNDS = ["1er Tour", "Demi-finales de Conférence", "Finales de Conférence", "Finales NBA"];
const bkTeam = (s, id) => `<div class="bk-t${s.winnerId === id ? " win" : ""}">${dot(s.teams[id].abbreviation)}<span>${esc(s.teams[id].name)}</span><b>${s.wins[id]}</b></div>`;
function bkNode(s, byRT) {
  const kids = s.round > 1 ? s.ids.map(id => byRT.get((s.round - 1) + ":" + id)).filter(Boolean) : [];
  return `<div class="bk-node">${kids.length ? `<div class="bk-kids">${kids.map(k => `<div class="bk-kid">${bkNode(k, byRT)}</div>`).join("")}</div>` : ""}<div class="bk-card" data-series="${s.key}" title="Voir les matchs de la série">${bkTeam(s, s.ids[0])}${bkTeam(s, s.ids[1])}</div></div>`;
}
function bracketTree(series, y) {
  const fin = series.filter(s => s.round === 4).sort((a, b) => b.start - a.start)[0];
  if (!fin) return null;
  const byRT = new Map(); series.forEach(s => s.ids.forEach(id => byRT.set(s.round + ":" + id, s)));
  const [x, z] = fin.ids; let L = x, R = z;
  if (fin.teams[z].conference === "West" && fin.teams[x].conference !== "West") { L = z; R = x; }
  const lr = byRT.get("3:" + L), rr = byRT.get("3:" + R);
  if (!lr && !rr) return null;
  const done = fin.winnerId != null, champ = done ? fin.teams[fin.winnerId] : null, mvp = done ? FMVP[y] : null;
  const confL = CONF[fin.teams[L].conference] || "", confR = CONF[fin.teams[R].conference] || "";
  return `<div class="bk-fit"><div class="bk-titles"><span>Conférence ${confL}</span><span>Conférence ${confR}</span></div><div class="bk-wrap"><div class="bk-side">${lr ? bkNode(lr, byRT) : ""}</div><div class="bk-link"></div><div class="bk-final"><div class="bk-champ">${done ? "Champions NBA " + y : "Finales NBA " + y}</div>${champ ? `<div class="bk-cn">${esc(champ.full_name)}</div>` : ""}<div class="bk-gold" data-series="${fin.key}" title="Voir les matchs de la finale"><small>FINALES NBA</small>${bkTeam(fin, fin.ids[0])}${bkTeam(fin, fin.ids[1])}</div>${mvp ? `<div class="bk-mvp">MVP des finales : <span>${esc(mvp)}</span></div>` : ""}</div><div class="bk-link"></div><div class="bk-side rev">${rr ? bkNode(rr, byRT) : ""}</div></div></div>`;
}
/* Adapte le tableau à la largeur disponible (réduction jusqu'à 60 %, défilement horizontal en dessous) */
function fitBracket(sel) {
  const box = $(typeof sel === "string" ? sel : "#bracket"), fit = box && box.querySelector(".bk-fit"); if (!fit) return;
  const wrap = fit.querySelector(".bk-wrap"), avail = box.clientWidth; if (!wrap || !avail) return;
  fit.style.transform = ""; fit.style.width = ""; fit.style.marginLeft = ""; box.style.height = "";
  const w = wrap.offsetWidth, k = Math.max(0.6, Math.min(1, avail / w));
  fit.style.width = w + "px"; fit.style.transformOrigin = "0 0"; fit.style.transform = `scale(${k})`;
  fit.style.marginLeft = Math.max(0, (avail - w * k) / 2) + "px"; box.style.height = Math.ceil(fit.offsetHeight * k) + "px";
}
function openSeries(key) {
  const s = state.series && state.series.get(key); if (!s) return;
  const [a, b] = s.ids, A = s.teams[a], B = s.teams[b];
  $("#series-title").textContent = `${ROUNDS[s.round - 1]} · ${A.full_name} ${s.wins[a]}–${s.wins[b]} ${B.full_name}`;
  $("#series-note").textContent = (s.winnerId ? `${s.teams[s.winnerId].full_name} remporte la série. ` : "Série en cours. ") + "Clique sur un match pour voir la feuille de match.";
  $("#series-body").innerHTML = s.games.map((g, i) => {
    const wn = g.h > g.a ? g.home : g.away;
    return `<button class="ser-game" data-game="${g.id}"><span class="sg-n">Match ${i + 1}</span><span class="sg-d">${esc(fmtLong(g.date))}</span><span class="sg-m"><span class="${g.a > g.h ? "w" : ""}">${dot(g.away)}${esc(g.away)} <b>${g.a}</b></span><span class="at">@</span><span class="${g.h > g.a ? "w" : ""}"><b>${g.h}</b> ${esc(g.home)}${dot(g.home)}</span></span><span class="sg-go">Feuille de match →</span></button>`;
  }).join("");
  $("#series-modal").showModal();
}
async function showPlayoffs() {
  const y = +$("#playoff-year").value, token = ++state.playoffToken;
  $("#bracket").innerHTML = '<div class="loading">Chargement des playoffs…</div>';
  $("#series-detail").innerHTML = "";
  let games;
  try { games = (await fetchAll("games", { "seasons[]": y - 1, postseason: "true" }, 6)).map(normGame); }
  catch (e) { if (token === state.playoffToken) $("#bracket").innerHTML = '<div class="empty-state">Playoffs indisponibles pour le moment.</div>'; return; }
  if (token !== state.playoffToken) return;
  const series = buildSeries(games, y);
  games.forEach(g => state.gameIndex.set(g.id, g)); state.series = new Map(series.map(x => [x.key, x]));
  if (!series.length) { $("#bracket").innerHTML = '<div class="empty-state">Aucune série disponible pour cette édition.</div>'; return; }
  $("#bracket").innerHTML = bracketTree(series, y) || `<div class="bracket">${ROUNDS.map((n, i) => `<div class="bracket-col"><h3>${n}</h3>${series.filter(s => s.round === i + 1).map(s => { const [a, b] = s.ids; return `<div class="bracket-match"><div class="${s.winnerId === a ? "champ" : ""}"><span>${esc(s.teams[a].name)}</span><b>${s.wins[a]}</b></div><div><span>${esc(s.teams[b].name)}</span><b>${s.wins[b]}</b></div></div>`; }).join("") || '<div class="empty-state">—</div>'}</div>`).join("")}</div>`;
  fitBracket();
  $("#series-detail").innerHTML = [...series].sort((a, b) => b.round - a.round || a.start - b.start).map(s => {
    const [a, b] = s.ids;
    return `<article class="series-card"><h3>${ROUNDS[s.round - 1]} · ${esc(s.teams[a].full_name)} ${s.wins[a]}–${s.wins[b]} ${esc(s.teams[b].full_name)}</h3><p>${s.winnerId ? esc(s.teams[a].full_name) + " remporte la série " + s.wins[a] + "–" + s.wins[b] : "Série en cours"}</p><details><summary>Voir les matchs</summary><ul>${s.games.map((g, i) => `<li>Match ${i + 1} · ${fmtLong(g.date)} · ${esc(g.away)} ${g.a} – ${g.h} ${esc(g.home)}</li>`).join("")}</ul></details></article>`;
  }).join("");
}


/* ---------- NBA Cup ---------- */
const cupState = { data: null, token: 0 };
async function loadCupData() {
  if (cupState.data) return cupState.data;
  try { const r = await fetch("/cup.json"); cupState.data = await r.json(); } catch (e) { cupState.data = { teams: {}, editions: {} }; }
  return cupState.data;
}
const cupName = ab => (ab && cupState.data.teams[ab]) || ab || "À déterminer";
const cupDM = d => d ? new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(d + "T12:00:00Z")) : "";
const etDay = d => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(d);
const cupWinner = n => n && n.fin ? (n.sa > n.sb ? n.a : n.b) : null;
function cupNodes(ed) { return { E1: ed.east.qf[0], E2: ed.east.qf[1], ES: ed.east.sf, W1: ed.west.qf[0], W2: ed.west.qf[1], WS: ed.west.sf, F: ed.final }; }
function cupLink(N) { N.ES.a = cupWinner(N.E1); N.ES.b = cupWinner(N.E2); N.WS.a = cupWinner(N.W1); N.WS.b = cupWinner(N.W2); N.F.a = cupWinner(N.ES); N.F.b = cupWinner(N.WS); }
/* Édition en cours : résultats conservés côté serveur (KV) via /api/cup, identiques et rapides pour tous les visiteurs */
async function cupResolveCurrent(ed) {
  const N = cupNodes(ed), order = ["E1", "E2", "W1", "W2", "ES", "WS", "F"];
  let d = { res: {}, live: {} };
  try { const r = await fetch("/api/cup"); if (r.ok) d = await r.json(); } catch (e) {}
  const put = (n, c, fin) => { Object.assign(n, { sa: c.sa, sb: c.sb, id: c.id, fin }); if (!fin) n.live = true; if (c.raw) { try { state.gameIndex.set(c.id, normGame(c.raw)); } catch (e) {} } };
  order.forEach(k => { cupLink(N); const n = N[k], c = d.res && d.res[k], l = d.live && d.live[k]; if (c) put(n, c, true); else if (l && n.a && n.b) put(n, l, false); });
  cupLink(N);
}
const cupT = (n, s) => {
  const ab = n[s], sc = n[s === "a" ? "sa" : "sb"], sd = n.seeds && n.seeds[s === "a" ? 0 : 1], win = n.fin && ((n.sa > n.sb) === (s === "a"));
  return `<div class="bk-t${win ? " win" : ""}${ab ? "" : " tbd"}">${ab ? dot(ab) : '<i class="dot"></i>'}<span>${sd ? `<small class="sd">${sd}</small>` : ""}${esc(cupName(ab))}</span><b>${sc != null ? sc : ""}</b></div>`;
};
const cupLabel = n => n.when || cupDM(n.date || (n.dates && n.dates[0]));
const cupCard = n => `<div class="bk-card"${n.id ? ` data-game="${n.id}" title="Voir la feuille de match"` : ""}>${cupT(n, "a")}${cupT(n, "b")}<div class="bk-d">${esc(cupLabel(n))}${n.live ? ' · <b class="live-label">EN DIRECT</b>' : ""}</div></div>`;
const cupSide = (c, rev) => `<div class="bk-side${rev ? " rev" : ""}"><div class="bk-node"><div class="bk-kids">${c.qf.map(q => `<div class="bk-kid"><div class="bk-node">${cupCard(q)}</div></div>`).join("")}</div>${cupCard(c.sf)}</div></div>`;
function cupBracket(ed) {
  const f = ed.final, champ = cupWinner(f);
  return `<div class="bk-fit"><div class="bk-titles"><span>Conférence Est</span><span>Conférence Ouest</span></div><div class="bk-wrap">${cupSide(ed.east, false)}<div class="bk-link"></div><div class="bk-final"><div class="bk-champ">${champ ? "Vainqueur NBA Cup " + esc(ed.label) : "Finale NBA Cup " + esc(ed.label)}</div>${champ ? `<div class="bk-cn">${esc(cupName(champ))}</div>` : ""}<div class="bk-gold"${f.id ? ` data-game="${f.id}" title="Voir la feuille de match"` : ""}><small>FINALE</small>${cupT(f, "a")}${cupT(f, "b")}</div><div class="bk-d bare">${esc(cupLabel(f))}${f.place ? " · " + esc(f.place) : ""}</div>${ed.mvp ? `<div class="bk-mvp">MVP du tournoi : <span>${esc(ed.mvp)}</span></div>` : ""}</div><div class="bk-link"></div>${cupSide(ed.west, true)}</div></div>`;
}
function cupDetail(ed) {
  const rows = [["Quart de finale · Est", ed.east.qf[0]], ["Quart de finale · Est", ed.east.qf[1]], ["Quart de finale · Ouest", ed.west.qf[0]], ["Quart de finale · Ouest", ed.west.qf[1]], ["Demi-finale · Est", ed.east.sf], ["Demi-finale · Ouest", ed.west.sf], ["Finale", ed.final]];
  const tm = (n, s) => `${n[s] ? dot(n[s]) + " " : ""}${esc(cupName(n[s]))}`;
  return `<div class="table-wrap"><table><thead><tr><th>Tour</th><th>Date</th><th>Match</th><th>Score</th><th>Lieu</th></tr></thead><tbody>${rows.map(([r, n]) => `<tr${n.id ? ` class="pl-row" data-game="${n.id}" tabindex="0"` : ""}><td>${r}</td><td>${esc(cupLabel(n))}</td><td>${tm(n, "a")} – ${tm(n, "b")}</td><td>${n.sa != null ? `<b>${n.sa} – ${n.sb}</b>` : "—"}</td><td>${esc(n.place || "")}</td></tr>`).join("")}</tbody></table></div>`;
}
function cupHistory(data, cur) {
  const keys = Object.keys(data.editions).sort().reverse();
  return `<div class="table-wrap"><table><thead><tr><th>Édition</th><th>Champion</th><th>Finaliste</th><th>Score</th><th>MVP</th><th>Lieu</th></tr></thead><tbody>${keys.map(k => {
    const e = data.editions[k], f = e.final, w = e.champion, lo = w ? (f.a === w ? f.b : f.a) : null, sc = w ? (f.a === w ? `${f.sa} – ${f.sb}` : `${f.sb} – ${f.sa}`) : "—";
    return `<tr class="pl-row${k === cur ? " active-ed" : ""}" data-ed="${k}" tabindex="0"><td><b>${esc(e.label)}</b> <span class="muted">${esc(e.name)}</span></td><td>${w ? dot(w) + " " + esc(cupName(w)) : '<span class="muted">En cours</span>'}</td><td>${lo ? dot(lo) + " " + esc(cupName(lo)) : "—"}</td><td>${sc}</td><td>${esc(e.mvp || "—")}</td><td>${esc(f.place || "")}</td></tr>`;
  }).join("")}</tbody></table></div>`;
}
async function showCup() {
  const token = ++cupState.token, data = await loadCupData(), sel = $("#cup-year");
  const keys = Object.keys(data.editions).sort().reverse();
  if (!sel.options.length) sel.innerHTML = keys.map(k => { const e = data.editions[k]; return `<option value="${k}">${esc(e.label)} · ${esc(e.name)}${e.current ? " (en cours)" : ""}</option>`; }).join("");
  const key = sel.value || keys[0], ed = JSON.parse(JSON.stringify(data.editions[key]));
  if (ed.current) { $("#cup-bracket").innerHTML = '<div class="loading">Chargement du tableau…</div>'; try { await cupResolveCurrent(ed); } catch (e) {} if (token !== cupState.token) return; }
  const done = !!cupWinner(ed.final);
  $("#cup-note").textContent = ed.current ? (done ? "Édition terminée." : "Édition en cours : le tableau se complète au fil des matchs. Clique sur un match terminé pour sa feuille de match.") : `Édition ${ed.label} (${ed.name}) : données conservées, résultats définitifs.`;
  $("#cup-bracket").innerHTML = cupBracket(ed); $("#cup-detail").innerHTML = cupDetail(ed); $("#cup-history").innerHTML = cupHistory(data, key);
  fitBracket("#cup-bracket");
}
function cupClick(e) {
  const g = e.target.closest("[data-game]"); if (g && g.dataset.game) { openGame(+g.dataset.game); return; }
  const r = e.target.closest("[data-ed]"); if (r) { $("#cup-year").value = r.dataset.ed; showCup(); window.scrollTo({ top: 0, behavior: "smooth" }); }
}

/* ---------- Navigation, thème, rafraîchissement ---------- */
const LOADERS = { cup: () => showCup(), calendar: () => showCalendar(), teams: () => showTeams(), players: () => showPlayers(), stats: () => showLeaders(), standings: () => showStandings(), playoffs: () => showPlayoffs() };
const ROUTES = { home: "/", calendar: "/calendrier", teams: "/equipes", players: "/joueurs", stats: "/statistiques", standings: "/classement", playoffs: "/playoffs", cup: "/nba-cup" };
const PAGE_TITLE = { home: "La Team Basket — L'actu NBA, au quotidien", calendar: "Calendrier NBA — La Team Basket", teams: "Équipes NBA — La Team Basket", players: "Joueurs NBA : statistiques de la saison — La Team Basket", stats: "Statistiques NBA — La Team Basket", standings: "Classement NBA — La Team Basket", cup: "NBA Cup : tableau, résultats et palmarès — La Team Basket", playoffs: "Playoffs NBA — La Team Basket" };
const pageFromPath = p => Object.keys(ROUTES).find(k => ROUTES[k] === (p.length > 1 ? p.replace(/\/+$/, "") : p)) || "home";
function navigate(page, opts = {}) {
  if (!ROUTES[page]) page = "home";
  $$(".page").forEach(p => p.classList.toggle("active", p.id === `page-${page}`));
  $$(".nav-link[data-page]").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  document.title = PAGE_TITLE[page];
  const can = document.head.querySelector('link[rel=canonical]'); if (can) can.href = location.origin.replace(/^https?:\/\/[^/]+/, "https://lateambasket.com") + ROUTES[page];
  if (opts.push !== false && location.pathname !== ROUTES[page]) history.pushState({ page }, "", ROUTES[page]);
  window.scrollTo({ top: 0, behavior: opts.push === false ? "auto" : "smooth" });
  $(".main-nav").classList.remove("open");
  if (LOADERS[page]) LOADERS[page]();
  scheduleBand(); setTimeout(scheduleBand, 400);
  const act = document.querySelector(".nav-link.active"); if (act && act.scrollIntoView) act.scrollIntoView({ inline: "center", block: "nearest" });
}
function initTheme() { const saved = localStorage.getItem("ltb-theme"); if (saved === "light") document.body.dataset.theme = "light"; updateThemeButton(); }
function updateThemeButton() { const light = document.body.dataset.theme === "light"; $(".theme-icon").textContent = light ? "☾" : "☼"; $(".theme-label").textContent = light ? "Mode sombre" : "Mode clair"; $("#theme-toggle").setAttribute("aria-label", light ? "Passer en mode sombre" : "Passer en mode clair"); }
function setNotice(ok) {
  const n = $(".demo-notice"); if (!n) return;
  n.classList.toggle("show", !ok || !!state.noStats); // affiché seulement en cas de problème
  n.innerHTML = !ok ? "<span>HORS LIGNE</span> Les données NBA sont momentanément indisponibles. Réessaie dans quelques instants." : state.noStats ? "<span>INFO</span> Statistiques individuelles momentanément indisponibles." : "";
}
function setHeadline() {
  const el = $("#page-home .section-heading .eyebrow");
  if (el) (el.firstChild || el).textContent = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()).toUpperCase() + " · ÉDITION DU JOUR ";
}
async function refreshData() {
  memCache.clear(); state.countdown = 300;
  try {
    if (!TV.loaded) await loadDiffusions();
    await loadWindow(); showTicker(); showScores(); showBroadcasts();
    standingsData(false).then(() => { showHomeStandings(); showTicker(); }).catch(showHomeStandings);
    { const ln = lastNight(); loadTops((ln[0] ? ln[0].date : ymd(new Date())).slice(0, 7)); }
    await loadNightStats(); showTicker(); showFrench(); showTop();
    if ($("#page-stats").classList.contains("active")) showLeaders();
    setNotice(true);
    loadSeasonLeaders(); // fait avancer le calcul des statistiques de saison à chaque visite (réponse ignorée ici)
  } catch (e) {
    setNotice(false);
    $("#ticker-track").innerHTML = '<div class="empty-state">Scores indisponibles pour le moment.</div>';
    $("#home-scores").innerHTML = '<div class="empty-state">Scores indisponibles pour le moment.</div>';
  }
}
function tick() {
  state.countdown--;
  if (state.countdown <= 0) { refreshData(); }
  const m = String(Math.floor(Math.max(0, state.countdown) / 60)).padStart(2, "0"), s = String(Math.max(0, state.countdown) % 60).padStart(2, "0");
  $("#refresh-label").textContent = `Actualisation dans ${m}:${s}`;
}
/* Statistiques d'un match en bas d'un article (choisi dans l'administration) */
async function initArticleBox() {
  const box = $("#article-box"); if (!box) return;
  const id = +box.dataset.game, date = box.dataset.date, wrap = box.querySelector(".ab-body"), note = box.querySelector(".modal-note");
  let g = null;
  try {
    const d = await nba("games", { start_date: date, end_date: date, per_page: 100 });
    const raw = (d.data || []).find(r => r.id === id); if (!raw) { box.hidden = true; return; }
    g = normGame(raw); state.gameIndex.set(g.id, g);
    if (!g.final && !g.live) { note.textContent = "Match à venir : les statistiques seront disponibles après la rencontre."; wrap.innerHTML = ""; return; }
    const c = await getBox(g);
    if (!c) { wrap.innerHTML = boxFallback(g); note.textContent = "Les statistiques détaillées de ce match ne sont pas disponibles pour le moment."; return; }
    const starters = await getStarters(g, c), m = c.match;
    wrap.innerHTML = boxSummary(g, m, c) + teamTable(m.awayTeam.displayName || g.away, g.a, c.box.away.players, starters, g.away, g.a > g.h) + teamTable(m.homeTeam.displayName || g.home, g.h, c.box.home.players, starters, g.home, g.h > g.a);
    note.textContent = c.ready ? "" : "Feuille de match pas encore complète : les chiffres peuvent évoluer.";
  } catch (e) { note.textContent = "Statistiques détaillées indisponibles pour le moment."; wrap.innerHTML = g && g.final ? boxFallback(g) : ""; }
}
function initSsr() {
  initArticleBox();
  $("#ticker-track").innerHTML = '<div class="empty-state">Chargement des scores…</div>';
  state.tickerMode = "results";
  $$(".ticker-tab").forEach(b => b.addEventListener("click", () => { state.tickerMode = b.dataset.ticker; showTicker(); }));
  $("#ticker-track").addEventListener("click", e => { const b = e.target.closest("[data-game]"); if (b && b.dataset.game) openGame(+b.dataset.game); });
  $("#ticker-prev").onclick = () => $("#ticker-track").scrollBy({ left: -480, behavior: "smooth" });
  $("#ticker-next").onclick = () => $("#ticker-track").scrollBy({ left: 480, behavior: "smooth" });
  $("#modal-close").onclick = () => $("#match-modal").close();
  document.querySelectorAll("dialog").forEach(d => d.addEventListener("close", () => { const a = document.activeElement; if (a && a.classList && a.classList.contains("tcard")) a.blur(); })); // pas de cadre bleu sur le bandeau après la fermeture
  const label = () => { const c = Math.max(0, state.countdown); $("#refresh-label").textContent = `Actualisation dans ${String(Math.floor(c / 60)).padStart(2, "0")}:${String(c % 60).padStart(2, "0")}`; };
  const load = async () => { state.countdown = 300; label(); try { if (!TV.loaded) await loadDiffusions(); await loadWindow(); showTicker(); } catch (e) { $("#ticker-track").innerHTML = '<div class="empty-state">Scores indisponibles pour le moment.</div>'; } };
  $("#refresh-btn").onclick = () => { $("#refresh-label").textContent = "Actualisation…"; load(); };
  load(); setInterval(() => { state.countdown--; if (state.countdown <= 0) load(); else label(); }, 1000);
}
function init() {
  if (document.body.dataset.ssr) return initSsr();
  initTheme(); setHeadline(); showNews();
  $("#ticker-track").innerHTML = '<div class="empty-state">Chargement des scores…</div>';
  $("#home-scores").innerHTML = '<div class="loading">Chargement des scores…</div>';
  showFrench(); showTop();
  $("#year").textContent = new Date().getFullYear();
  for (let y = 2026; y >= 1980; y--) $("#playoff-year").insertAdjacentHTML("beforeend", `<option value="${y}">${y} · Playoffs</option>`);
  $("#bracket").innerHTML = ""; $("#series-detail").innerHTML = "";
  { const p0 = pageFromPath(location.pathname); if (p0 !== "home") navigate(p0, { push: false }); else history.replaceState({ page: "home" }, ""); }
  refreshData(); setInterval(tick, 1000);

  $$(".nav-link[data-page], .brand[data-page]").forEach(b => b.addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); navigate(b.dataset.page); }));
  window.addEventListener("popstate", () => navigate(pageFromPath(location.pathname), { push: false }));
  $$("[data-goto]").forEach(b => b.addEventListener("click", () => navigate(b.dataset.goto)));
  $$(".ticker-tab").forEach(b => b.addEventListener("click", () => { state.tickerMode = b.dataset.ticker; showTicker(); }));
  const openFrom = e => { const b = e.target.closest("[data-game]"); if (b && b.dataset.game) openGame(+b.dataset.game); };
  ["#ticker-track", "#home-scores", "#top-performances"].forEach(s => $(s).addEventListener("click", openFrom));
  $("#ticker-prev").onclick = () => $("#ticker-track").scrollBy({ left: -480, behavior: "smooth" });
  $("#ticker-next").onclick = () => $("#ticker-track").scrollBy({ left: 480, behavior: "smooth" });
  $("#refresh-btn").onclick = () => { $("#refresh-label").textContent = "Actualisation…"; refreshData(); };
  $("#calendar-filter").onchange = () => { if (state.calGames) renderCalendar(); };
  $("#calendar-body").addEventListener("click", e => { if (e.target.closest("[data-more]")) { state.calLimit += 60; renderCalendar(); return; } openFrom(e); });
  $("#team-search").oninput = () => { if (state.teams) renderTeams(); };
  $("#team-grid").addEventListener("click", e => { const c = e.target.closest("[data-team]"); if (c) openTeam(c.dataset.team); });
  $("#team-close").onclick = () => $("#team-modal").close();
  $("#team-modal").addEventListener("close", () => { state.activeTeam = null; });
  $("#team-modal").addEventListener("click", e => { if (e.target.id === "team-modal") $("#team-modal").close(); });
  $("#player-close").onclick = () => $("#player-modal").close();
  $("#player-modal").addEventListener("click", e => { if (e.target.id === "player-modal") $("#player-modal").close(); });
  $("#player-search").oninput = () => { state.plLimit = 100; state.plMode === "hof" ? renderHof() : state.plMode === "inj" ? renderInjuries() : renderPlayers(); };
  $("#pl-mode").addEventListener("click", e => { const b = e.target.closest("button[data-m]"); if (!b) return; state.plMode = b.dataset.m; $$("#pl-mode button").forEach(x => x.classList.toggle("active", x === b)); $("#pl-season").hidden = state.plMode !== "season"; $("#pl-hof").hidden = state.plMode !== "hof"; $("#pl-inj").hidden = state.plMode !== "inj"; state.plMode === "hof" ? showHof() : state.plMode === "inj" ? showInjuries() : renderPlayers(); });
  $("#inj-table thead").addEventListener("click", e => { const th = e.target.closest("th[data-k]"); if (!th) return; const k = th.dataset.k; state.injSort = { k, dir: state.injSort.k === k ? -state.injSort.dir : (k === "pts" || k === "reb" || k === "ast" ? -1 : 1) }; renderInjuries(); });
  $("#inj-body").addEventListener("click", e => { const r = e.target.closest("[data-inj]"); if (r) openPlayerByName(r.dataset.inj); });
  $("#hof-table thead").addEventListener("click", e => { const th = e.target.closest("th[data-k]"); if (!th) return; const k = th.dataset.k; state.hofSort = { k, dir: state.hofSort.k === k ? -state.hofSort.dir : (k === "n" ? 1 : -1) }; $$("#hof-table th").forEach(x => x.classList.toggle("sorted", x === th)); renderHof(); });
  $("#hof-body").addEventListener("click", e => { const r = e.target.closest("[data-hof]"); if (r) openHof(r.dataset.hof); });
  $("#player-table thead").addEventListener("click", e => { const th = e.target.closest("th[data-k]"); if (!th) return; const k = +th.dataset.k; state.plSort = { k, dir: state.plSort.k === k ? -state.plSort.dir : (k <= 1 ? 1 : -1) }; $$("#player-table th").forEach(x => x.classList.toggle("sorted", x === th)); renderPlayers(); });
  $("#player-body").addEventListener("click", e => { const r = e.target.closest("[data-pl]"); if (r) openPlayer(+r.dataset.pl); });
  $("#player-body").addEventListener("keydown", e => { if (e.key === "Enter") { const r = e.target.closest("[data-pl]"); if (r) openPlayer(+r.dataset.pl); } });
  $("#playoff-year").onchange = showPlayoffs;
  $("#home-conf").addEventListener("click", e => { const b = e.target.closest("button[data-conf]"); if (!b) return; homeConf = b.dataset.conf; $$("#home-conf button").forEach(x => x.classList.toggle("active", x === b)); showHomeStandings(); });
  $("#theme-toggle").onclick = () => { document.body.dataset.theme = document.body.dataset.theme === "dark" ? "light" : "dark"; localStorage.setItem("ltb-theme", document.body.dataset.theme); updateThemeButton(); };
  $("#mobile-menu").onclick = () => $(".main-nav").classList.toggle("open");
  $("#modal-close").onclick = () => $("#match-modal").close();
  $("#series-close").onclick = () => $("#series-modal").close();
  $("#series-body").addEventListener("click", openFrom);
  $("#bracket").addEventListener("click", e => { const c = e.target.closest("[data-series]"); if (c) openSeries(c.dataset.series); });
  window.addEventListener("resize", () => { clearTimeout(state.fitT); state.fitT = setTimeout(() => { fitBracket(); fitBracket("#cup-bracket"); }, 120); });
  $("#cup-year").onchange = showCup;
  $("#cup-bracket").addEventListener("click", cupClick); $("#cup-detail").addEventListener("click", cupClick); $("#cup-history").addEventListener("click", cupClick);
  $("#all-news").onclick = () => { location.href = "/actu"; };
}
/* Ligne de démarcation : suit le bas du titre de la page (zone sombre au-dessus, ardoise en dessous) */
function updateBand() {
  try {
    const pg = document.querySelector(".page.active") || document.querySelector("main .page");
    const key = ((pg && pg.id) || "").replace("page-", "") || location.pathname.split("/")[1] || "home";
    document.body.dataset.page = key; // sert à placer le ballon d'arrière-plan
    const h = pg && pg.querySelector(".page-heading,.section-heading");
    if (pg && (pg.classList.contains("article") || !h)) { // article, fiche… : le contenu commence sous le bandeau de couleur
      const hd = document.querySelector(".site-header"), Yy = window.scrollY, hb = hd ? hd.getBoundingClientRect().bottom + Yy : 0;
      document.body.style.setProperty("--band", Math.round(Math.max(pg.getBoundingClientRect().top + Yy - 10, hb + 6)) + "px"); return;
    }
    if (!h) return;
    const Y = window.scrollY, top = r => r.top + Y, bot = r => r.bottom + Y;
    const hr = h.getBoundingClientRect();
    let band;
    const day = pg.querySelector(".prog-day h2"), stats = pg.querySelector(".prog-stats"), bk = pg.querySelector("#bracket, #cup-bracket"), intro = pg.querySelector(".bracket-intro");
    if (day && stats) band = (bot(stats.getBoundingClientRect()) + top(day.getBoundingClientRect())) / 2; // Programme TV : entre les compteurs de matchs et la 1re date
    else if (bk && intro) { // Playoffs : un peu au-dessus de « Conférence Ouest »
      const lab = [...bk.querySelectorAll("*")].find(e => !e.children.length && /^conf/i.test(e.textContent.trim()));
      band = lab ? top(lab.getBoundingClientRect()) - 16 : bot(intro.getBoundingClientRect()) + 16;
    } else if (/^(home|calendar|calendrier|teams|equipes|players|joueurs|stats|statistiques|standings|classement)$/.test(key)) {
      band = Math.max(bot(hr) + (key === "home" ? 110 : 34), top(hr) + 230); // même hauteur que « À la une »
    } else band = bot(hr) + 34;
    document.body.style.setProperty("--band", Math.round(band) + "px");
  } catch (e) { /* valeur CSS par défaut */ }
}
let bandRaf = 0; const scheduleBand = () => { cancelAnimationFrame(bandRaf); bandRaf = requestAnimationFrame(updateBand); };
document.addEventListener("DOMContentLoaded", () => { scheduleBand(); window.addEventListener("resize", scheduleBand); window.addEventListener("load", scheduleBand); if (window.ResizeObserver) new ResizeObserver(scheduleBand).observe(document.body); new MutationObserver(scheduleBand).observe(document.body, { attributes: true, attributeFilter: ["data-theme"] }); });
document.addEventListener("DOMContentLoaded", init);

/* Tri des colonnes dans les feuilles de match : 1er clic décroissant, 2e croissant, 3e ordre d'origine */
document.addEventListener("click", e => {
  const th = e.target.closest("table.box th"); if (!th) return;
  const table = th.closest("table"), body = table.tBodies[0], idx = th.cellIndex;
  const rows = [...body.querySelectorAll("tr:not(.box-total)")], total = body.querySelector("tr.box-total");
  const cur = th.dataset.dir || "", next = cur === "" ? "desc" : cur === "desc" ? "asc" : "";
  table.querySelectorAll("th").forEach(h => { delete h.dataset.dir; });
  if (next) th.dataset.dir = next;
  const val = r => { const t = r.cells[idx].textContent.trim(); if (idx === 0) return t.toLowerCase(); const m = t.replace(",", ".").match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : -Infinity; };
  rows.forEach(r => { if (r.classList.contains("starter-last")) r.dataset.sl = "1"; r.classList.remove("starter-last"); });
  if (!next) { rows.sort((a, b) => a.dataset.i - b.dataset.i); rows.forEach(r => { if (r.dataset.sl) r.classList.add("starter-last"); }); }
  else rows.sort((a, b) => { const x = val(a), y = val(b), c = typeof x === "string" ? x.localeCompare(y, "fr") : x - y; return (next === "desc" ? -c : c) || a.dataset.i - b.dataset.i; });
  rows.forEach(r => body.insertBefore(r, total));
});

document.addEventListener("keydown", e => { if (e.key !== "Enter") return; const el = e.target.closest && e.target.closest("[data-pname]"); if (el) openPlayerByName(el.dataset.pname); });

/* Compteur de visites anonyme (aucun cookie, aucun identifiant) : un seul envoi par chargement de page */
(function () {
  try {
    if (/^\/admin/.test(location.pathname) || localStorage.getItem("ltb-nocount") || !navigator.sendBeacon) return;
    var r = document.referrer, visit = !r;
    if (r) { try { visit = new URL(r).host !== location.host; } catch (e) { visit = true; } }
    navigator.sendBeacon("/api/hit", visit ? "1" : "0");
  } catch (e) {}
})();

/* Archivage des feuilles de match : au plus un déclenchement par visite (le serveur limite, verrouille et plafonne) */
(function () {
  try {
    if (/^\/admin/.test(location.pathname)) return;
    setTimeout(function () { fetch("/api/archive", { method: "POST", keepalive: true }).catch(function () {}); }, 6000);
  } catch (e) {}
})();
