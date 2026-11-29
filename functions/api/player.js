// Fiche joueur : statistiques par saison (Highlightly), enregistrées une fois pour toutes dans KV (STATS).
// - GET /api/player?name=Luka%20Doncic  (ou ?id=45)
// - Les saisons passées ne changent plus ; la saison en cours est rafraîchie au plus une fois par semaine.
// - Plafond quotidien de requêtes Highlightly pour cette fonction (le reste du quota sert aux feuilles de match).
const BASE = "https://nba.highlightly.net/";
const DAILY_CAP = 25;          // requêtes Highlightly/jour pour les fiches (+1 pour l'annuaire des identifiants)
const FRESH_MS = 7 * 864e5;    // une fiche est considérée à jour pendant 7 jours
const MAP_MS = 14 * 864e5;
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const j = (o, status = 200, cc = "public, max-age=300") => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Cache-Control": cc } });
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());

async function hl(env, kv, path) {
  const key = "plb:" + today();
  const used = Number(await kv.get(key)) || 0;
  if (used >= DAILY_CAP + 1) return { quota: true };
  await kv.put(key, String(used + 1), { expirationTtl: 172800 });
  const r = await fetch(BASE + path, { headers: { "x-rapidapi-key": env.HIGHLIGHTLY_KEY } });
  if (r.status === 429) return { quota: true };
  if (!r.ok) return { error: r.status };
  return { data: await r.json() };
}

const V = (stats, name) => { const s = (stats || []).find(x => x.name === name); return s ? Number(s.value) || 0 : 0; };
function parse(data) {
  const p = Array.isArray(data) ? data[0] : data;
  return ((p && p.perSeason) || []).filter(s => s.league === "NBA").map(s => {
    const st = s.stats || [];
    return { s: s.season, tm: (s.teams || []).map(t => t.abbreviation), g: V(st, "Total Games Played"), gs: V(st, "Total Games Started"), min: V(st, "Total Minutes Played"),
      fgm: V(st, "Total Field Goals Made"), fga: V(st, "Total Field Goals Attempted"), tpm: V(st, "Total 3-Point Field Goals Made"), tpa: V(st, "Total 3-Point Field Goals Attempted"),
      ftm: V(st, "Total Free Throws Made"), fta: V(st, "Total Free Throws Attempted"), or: V(st, "Total Offensive Rebounds"), dr: V(st, "Total Defensive Rebounds"), tr: V(st, "Total Rebounds"),
      ast: V(st, "Total Assists"), tov: V(st, "Total Turnovers"), pf: V(st, "Total Fouls"), stl: V(st, "Total Steals"), blk: V(st, "Total Blocked Shots"), pts: V(st, "Total Points") };
  }).filter(r => r.g > 0).sort((a, b) => a.s - b.s);
}

export async function onRequestGet({ request, env }) {
  const kv = env.STATS;
  if (!kv || !env.HIGHLIGHTLY_KEY) return j({ error: "config" }, 503, "no-store");
  const url = new URL(request.url);
  let id = url.searchParams.get("id"), name = url.searchParams.get("name") || "";
  if (!id) {
    if (!name) return j({ error: "paramètre manquant" }, 400, "no-store");
    let map = await kv.get("plmap", "json");
    if (!map || Date.now() - map.t > MAP_MS) {
      const r = await hl(env, kv, "players?limit=1000&offset=0");
      if (r.data && Array.isArray(r.data.data)) { map = { t: Date.now(), m: {} }; for (const p of r.data.data) if (p.fullName && !map.m[norm(p.fullName)]) map.m[norm(p.fullName)] = p.id; await kv.put("plmap", JSON.stringify(map)); }
      else if (!map) return j({ error: r.quota ? "quota" : "annuaire" }, r.quota ? 429 : 502, "no-store");
    }
    id = map.m[norm(name)];
    if (!id) return j({ error: "inconnu" }, 404, "public, max-age=3600");
  }
  if (!/^\d+$/.test(String(id))) return j({ error: "id invalide" }, 400, "no-store");
  const rec = await kv.get("pl:" + id, "json");
  if (rec && Date.now() - rec.t < FRESH_MS) return j({ id: +id, seasons: rec.seasons, t: rec.t });
  const r = await hl(env, kv, `players/${id}/statistics`);
  if (r.data) {
    const seasons = parse(r.data);
    if (seasons.length || !rec) await kv.put("pl:" + id, JSON.stringify({ t: Date.now(), seasons }));
    return j({ id: +id, seasons: seasons.length ? seasons : (rec ? rec.seasons : []), t: Date.now() });
  }
  if (rec) return j({ id: +id, seasons: rec.seasons, t: rec.t, stale: true });
  return j({ error: r.quota ? "quota" : "api" }, r.quota ? 429 : 502, "no-store");
}
