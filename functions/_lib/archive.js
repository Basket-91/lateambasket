// Archive des feuilles de match (KV "STATS", clés box:<id match BallDontLie>)
//  - saison régulière : conservée jusqu'au 1er octobre de (saison + 2), puis supprimée automatiquement par Cloudflare
//  - playoffs et matchs à élimination directe de la NBA Cup : conservés indéfiniment (aucune expiration)
//  - format compact (~3 Ko par match)
const HLB = "https://nba.highlightly.net/";
const BDL = "https://api.balldontlie.io/v1/games";
const TZ = "Europe/Paris";
export const MAX_GAMES_RUN = 4;      // matchs traités par appel (limite de 50 sous-requêtes par exécution)
export const MAX_HL_GAMES_DAY = 15;  // matchs demandés à Highlightly par jour (≈ 30 requêtes sur les 100 du quota : le reste est réservé aux visiteurs)
const KEEP = 45;                        // si Highlightly indique moins de 45 requêtes restantes, l'archivage s'arrête pour laisser le quota aux visiteurs
const OLD_MS = 4 * 36e5;
const DAY = 864e5;

export const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export const ymd = ms => new Date(ms).toISOString().slice(0, 10);
const STAT = { min: "Total Minutes Played", pts: "Total Points Scored", fgm: "Successful Field Goals", fga: "Total Field Goals", tpm: "Successful 3PT Field Goals", tpa: "Total 3PT Field Goals", ftm: "Successful Free Throws", fta: "Total Free Throws", reb: "Total Rebounds", ast: "Total Assists", tov: "Total Turnovers", stl: "Total Steals", blk: "Total Blocks", oreb: "Total Offensive Rebounds", dreb: "Total Defensive Rebounds", pf: "Total Fouls", pm: "Plus Minus" };

function parsePlayer(p) {
  const o = { i: p.player && p.player.id, n: (p.player && p.player.name) || "", j: p.player && p.player.jersey };
  const list = p.statistics || [];
  for (const [k, n] of Object.entries(STAT)) { const s = list.find(x => x.name === n); o[k] = s ? Number(s.value) || 0 : 0; }
  return o;
}
export function parseBox(raw, m) {
  const teams = (Array.isArray(raw) ? raw : []).map(t => ({ id: t.team && t.team.id, players: (t.boxScores || []).map(parsePlayer) }));
  const home = teams.find(t => t.id === m.homeTeam.id) || teams[0];
  const away = teams.find(t => t.id === m.awayTeam.id) || teams[1];
  return { home: home ? home.players : [], away: away ? away.players : [] };
}
export const sameTeam = (h, b) => norm(h.displayName) === norm(b.full_name) || (!!h.abbreviation && h.abbreviation === b.abbreviation);

// Saison BallDontLie d'une date (la saison 2026-27 = 2026, elle commence en octobre)
export const seasonOf = d => { const y = +d.slice(0, 4), m = +d.slice(5, 7); return m >= 9 ? y : y - 1; };
// Fin de conservation d'un match de saison régulière : 1er octobre de (saison + 2)
export const expiryOf = season => Math.floor(Date.UTC(season + 2, 9, 1) / 1000);

// NBA Cup : match à élimination directe ? (date de tableau final ±1 jour ET les deux équipes parmi les 8 qualifiées de l'édition)
export function cupKnockout(cup, date, a, b) {
  const t = Date.parse(date + "T12:00:00Z");
  for (const ed of Object.values((cup && cup.editions) || {})) {
    const qf = [...((ed.east && ed.east.qf) || []), ...((ed.west && ed.west.qf) || [])];
    const teams = new Set(); qf.forEach(m => { if (m.a) teams.add(m.a); if (m.b) teams.add(m.b); });
    if (!teams.has(a) || !teams.has(b)) continue;
    const nodes = [...qf, ed.east && ed.east.sf, ed.west && ed.west.sf, ed.final].filter(Boolean);
    for (const n of nodes) for (const d of (n.dates || (n.date ? [n.date] : []))) if (Math.abs(Date.parse(d + "T12:00:00Z") - t) <= DAY) return true;
  }
  return false;
}

export function compact(g, m, box, starters, cup) {
  const season = g.season != null ? g.season : seasonOf(g.date);
  const perm = g.postseason ? "po" : (cupKnockout(cup, g.date, g.home_team.abbreviation, g.visitor_team.abbreviation) ? "cup" : "");
  const side = (pl) => pl.filter(p => p.min > 0).map(p => { const o = { ...p }; if (starters && (starters.has(p.i) || starters.has(norm(p.n)))) o.s = 1; return o; });
  const sc = (m.state && m.state.score) || {};
  return {
    v: 1, id: g.id, d: g.date, se: season, p: perm, m: m.id,
    hn: m.homeTeam.displayName || g.home_team.full_name, an: m.awayTeam.displayName || g.visitor_team.full_name,
    q: { a: sc.awayTeam || [], h: sc.homeTeam || [] },
    h: side(box.home), a: side(box.away), st: starters ? 1 : 0
  };
}

/* ---- accès aux sources ---- */
async function hlJson(env, path, params, used) {
  const u = new URL(HLB + path);
  for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
  used.n++;
  const r = await fetch(u, { headers: { "x-rapidapi-key": env.HIGHLIGHTLY_KEY } });
  if (r.status === 429) { const e = new Error("quota"); e.quota = true; throw e; }
  if (!r.ok) throw new Error("hl " + r.status);
  const left = parseInt(r.headers.get("x-ratelimit-requests-remaining"), 10);
  if (Number.isFinite(left) && left < KEEP) used.low = true;
  return r.json();
}
// Liste Highlightly d'une journée (mêmes clés que le relais /api/hl : la liste est partagée, donc rarement redemandée)
async function hlDay(env, date, used, sub) {
  const kv = env.STATS, mk = "hl:matches:" + [date, "NBA", TZ].join("|"), sk = "hl:mstale:" + mk.slice(10);
  try { sub.n++; const s = await kv.get(mk); if (s) return JSON.parse(s).data || []; } catch (e) {}
  try { sub.n++; const o = await kv.get(sk, "json"); if (o && o.b && Date.now() - o.t < 6 * 36e5) return JSON.parse(o.b).data || []; } catch (e) {}
  const j = await hlJson(env, "matches", { league: "NBA", date, timezone: TZ, limit: 100 }, used);
  try { sub.n++; await kv.put(sk, JSON.stringify({ t: Date.now(), b: JSON.stringify(j) })); } catch (e) {}
  return j.data || [];
}
async function findMatch(env, g, used, sub) {
  const t = Date.parse(g.datetime || g.date + "T12:00:00Z");
  for (const d of [...new Set([ymd(t), ymd(t + DAY), ymd(t - DAY)])]) {
    const m = (await hlDay(env, d, used, sub)).find(x => sameTeam(x.homeTeam, g.home_team) && sameTeam(x.awayTeam, g.visitor_team));
    if (m) return m;
  }
  return null;
}
const complete = raw => Array.isArray(raw) && raw.length === 2 && raw.every(t => t.boxScores && t.boxScores.length > 0);

// Archive un match terminé. Retourne "ok" | "skip" (données pas prêtes) ; lève {quota:true} si le quota Highlightly est atteint.
export async function archiveGame(env, g, cup, used, sub) {
  const kv = env.STATS;
  const m = await findMatch(env, g, used, sub);
  if (!m) return "skip";
  let raw = null;
  try { sub.n++; const c = await kv.get("hl:box-score/" + m.id); if (c) raw = JSON.parse(c); } catch (e) {}
  if (!complete(raw)) raw = await hlJson(env, "box-score/" + m.id, {}, used);
  if (!complete(raw)) return "skip";
  const box = parseBox(raw, m);
  if (!(box.home.some(p => p.min > 0) && box.away.some(p => p.min > 0))) return "skip";
  let starters = null;
  try {
    let l = null;
    sub.n++; const c = await kv.get("hl:lineups/" + m.id); if (c) l = JSON.parse(c);
    if (!l || !l.home) l = await hlJson(env, "lineups/" + m.id, {}, used);
    const s = new Set();
    for (const side of [l.home, l.away]) for (const p of (side && side.lineup) || []) if (p.isStarter) { s.add(p.id); s.add(norm(p.player || "")); }
    if (s.size) starters = s;
  } catch (e) { if (e.quota) throw e; }
  const rec = compact(g, m, box, starters, cup);
  const opt = rec.p ? undefined : { expiration: expiryOf(rec.se) };
  sub.n++;
  await kv.put("box:" + g.id, JSON.stringify(rec), opt);
  return "ok";
}

/* ---- orchestration d'un passage ---- */
async function bdlDay(env, start, end, sub) {
  sub.n++;
  const u = new URL(BDL);
  u.searchParams.set("start_date", start); u.searchParams.set("end_date", end); u.searchParams.set("per_page", "100");
  const r = await fetch(u, { headers: { Authorization: env.BALLDONTLIE_KEY } });
  if (!r.ok) { const e = new Error("bdl " + r.status); e.status = r.status; throw e; }
  return (await r.json()).data || [];
}
const finalOld = g => /final/i.test(String(g.status || "")) && (g.datetime ? Date.now() - Date.parse(g.datetime) > OLD_MS : g.date.slice(0, 10) < ymd(Date.now() - DAY));

export async function runArchive(env, cup) {
  const kv = env.STATS, out = { done: 0, skipped: 0, note: "" };
  if (!kv || !env.HIGHLIGHTLY_KEY || !env.BALLDONTLIE_KEY) return { ...out, note: "non configuré" };
  const sub = { n: 4 }, used = { n: 0 };
  const now = Date.now(), today = ymd(now);
  const lock = await kv.get("box:lock", "json");
  if (lock && now - lock.t < 90000) return { ...out, note: "occupé" };
  if (await kv.get("box:idle")) return { ...out, note: "à jour" };
  await kv.put("box:lock", JSON.stringify({ t: now }), { expirationTtl: 120 });
  const capKey = "box:cap:" + today;
  let cap = +(await kv.get(capKey)) || 0;
  if (cap >= MAX_HL_GAMES_DAY) return { ...out, note: "plafond du jour atteint" };

  const stop = ymd(now - 3 * DAY);                       // le rattrapage va jusqu'à J-3 ; J-3..J sont toujours traités en premier
  const recentFrom = stop;
  let cursor = (await kv.get("box:cursor")) || seasonOf(today) + "-10-01";
  const backEnd = ymd(Math.min(Date.parse(cursor + "T00:00:00Z") + 6 * DAY, Date.parse(stop + "T00:00:00Z")));
  const backing = cursor <= stop;

  let games = [];
  try {
    games = await bdlDay(env, recentFrom, today, sub);
    if (backing) games = games.concat(await bdlDay(env, cursor, backEnd, sub));
  } catch (e) { return { ...out, note: e.status === 429 ? "BallDontLie occupé" : "BallDontLie indisponible" }; }

  const seen = new Set();
  games = games.filter(g => g.status && !seen.has(g.id) && seen.add(g.id));
  const day = g => g.date.slice(0, 10);
  // récents d'abord (du plus récent au plus ancien), puis rattrapage du plus ancien au plus récent
  games.sort((a, b) => ((day(a) >= recentFrom) !== (day(b) >= recentFrom) ? (day(a) >= recentFrom ? -1 : 1) : day(a) >= recentFrom ? (day(a) < day(b) ? 1 : -1) : day(a) < day(b) ? -1 : 1));
  const pend = new Set();                                // jours de rattrapage non terminés
  const mark = g => { const d = day(g); if (backing && d >= cursor && d <= backEnd) pend.add(d); };
  let waiting = false;
  for (const g of games) {
    if (!finalOld(g)) { if (!/final/i.test(String(g.status))) continue; waiting = true; mark(g); continue; }
    if (sub.n > 36 || out.done + out.skipped >= MAX_GAMES_RUN || cap + Math.ceil(used.n / 2) >= MAX_HL_GAMES_DAY) { if (sub.n <= 36) { sub.n++; if (await kv.get("box:" + g.id)) continue; } waiting = true; mark(g); continue; }
    let have = false;
    try { sub.n++; have = !!(await kv.get("box:" + g.id)); } catch (e) {}
    if (have) continue;
    try {
      const r = await archiveGame(env, g, cup, used, sub);
      if (r === "ok") out.done++; else { out.skipped++; waiting = true; mark(g); }
      if (used.low) { out.note = "quota Highlightly réservé aux visiteurs"; await kv.put(capKey, String(MAX_HL_GAMES_DAY), { expirationTtl: 172800 }); break; }
    } catch (e) {
      if (e.quota) { out.note = "quota Highlightly atteint"; await kv.put(capKey, String(MAX_HL_GAMES_DAY), { expirationTtl: 172800 }); return out; }
      out.skipped++; waiting = true; mark(g);
    }
  }
  let next = cursor;
  if (backing) next = pend.size ? [...pend].sort()[0] : ymd(Date.parse(backEnd + "T00:00:00Z") + DAY);
  if (next !== cursor) await kv.put("box:cursor", next);
  cap += Math.ceil(used.n / 2);
  if (used.n) await kv.put(capKey, String(cap), { expirationTtl: 172800 });
  if (!waiting && !backing) await kv.put("box:idle", "1", { expirationTtl: 600 });
  out.cursor = next; out.hl = used.n; out.sub = sub.n;
  return out;
}
