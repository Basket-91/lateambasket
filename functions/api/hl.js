// Relais Highlightly (feuilles de match, compositions, matchs par date).
// La clé HIGHLIGHTLY_KEY reste secrète côté serveur.
// Optionnel : un espace KV lié sous le nom STATS permet de conserver les feuilles
// de match terminées (définitivement) (une seule requête API par match, tous visiteurs confondus).
const BASE = "https://nba.highlightly.net/";
const OK = /^(matches|box-score|standings|lineups|highlights|teams|players)(\/\d+(\/statistics)?)?$/;
const PARAMS = new Set(["league", "date", "timezone", "limit", "offset", "season", "leagueType", "year", "abbreviation", "leagueName", "name"]);

function ttlFor(p, stored) {
  if (/^(box-score|lineups)\//.test(p)) return stored ? 86400 : 120;
  if (p === "matches") return 600;
  return 3600;
}

// Vérifie qu'une réponse de feuille de match / compositions est complète avant de la figer
function complete(p, body) {
  try {
    const j = JSON.parse(body);
    if (p.startsWith("box-score/")) return Array.isArray(j) && j.length === 2 && j.every(t => t.boxScores && t.boxScores.length > 0);
    if (p.startsWith("lineups/")) return !!(j.home && j.home.lineup && j.home.lineup.length && j.away && j.away.lineup && j.away.lineup.length);
  } catch (e) {}
  return false;
}

const json = (body, status, cc) => new Response(body, { status, headers: { "Content-Type": "application/json", "Cache-Control": cc } });

export async function onRequestGet({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const p = url.searchParams.get("p") || "";
  if (!OK.test(p)) return json(JSON.stringify({ error: "endpoint non autorisé" }), 400, "no-store");

  const final = url.searchParams.get("final") === "1";
  const frozen = final && /^(box-score|lineups)\/\d+$/.test(p);
  const kv = env.STATS;

  // Liste des matchs d'une journée passée (>= 3 jours) : figée en base, jamais redemandée
  const dparam = url.searchParams.get("date") || "";
  const old = p === "matches" && /^\d{4}-\d{2}-\d{2}$/.test(dparam) && Date.parse(dparam + "T00:00:00Z") < Date.now() - 36 * 36e5;   // journée terminée depuis plus de 36 h : liste figée
  const mkey = "hl:matches:" + [dparam, url.searchParams.get("league"), url.searchParams.get("timezone")].join("|");
  if (old && kv) {
    const stored = await kv.get(mkey);
    if (stored) return json(stored, 200, "public, max-age=86400");
  }

  // 1. Stockage permanent (si KV configuré)
  if (frozen && kv) {
    const stored = await kv.get("hl:" + p);
    if (stored) return json(stored, 200, "public, max-age=86400");
  }

  // 2. Cache Cloudflare
  const cache = caches.default;
  const cacheKey = new Request(url.toString());
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  // 3. Appel Highlightly (seuls les paramètres connus sont transmis)
  const target = new URL(BASE + p);
  for (const [k, v] of url.searchParams) if (PARAMS.has(k)) target.searchParams.append(k, v);
  const upstream = await fetch(target, { headers: { "x-rapidapi-key": env.HIGHLIGHTLY_KEY } });
  const body = await upstream.text();

  // Liste des matchs d'un jour : on garde toujours la dernière version reçue (renouvelée au plus toutes les heures). Si l'API est indisponible ou son quota
  // atteint, on la ressert : les identifiants de matchs ne changent pas, et les feuilles de match déjà enregistrées restent consultables.
  const skey = "hl:mstale:" + mkey.slice(10);
  if (p === "matches" && kv && dparam) {
    if (upstream.ok) { waitUntil((async () => { try { const o = await kv.get(skey, "json"); if (!o || Date.now() - o.t > 36e5) await kv.put(skey, JSON.stringify({ t: Date.now(), b: body })); } catch (e) {} })()); }
    else { try { const o = await kv.get(skey, "json"); if (o && o.b) return json(o.b, 200, "public, max-age=300"); } catch (e) {} }
  }
  // Classement : dernière version reçue conservée (renouvelée au plus toutes les 30 min) et resservie si l'API est indisponible ou son quota atteint
  const stkey = "hl:sstale:" + url.search;
  if (p === "standings" && kv && stkey.length < 400) {
    if (upstream.ok) { waitUntil((async () => { try { const o = await kv.get(stkey, "json"); if (!o || Date.now() - o.t > 18e5) await kv.put(stkey, JSON.stringify({ t: Date.now(), b: body })); } catch (e) {} })()); }
    else { try { const o = await kv.get(stkey, "json"); if (o && o.b) return json(o.b, 200, "public, max-age=300"); } catch (e) {} }
  }
  if (!upstream.ok) return json(body, upstream.status, "no-store");

  if (old && kv) { try { const j = JSON.parse(body); if (Array.isArray(j.data) && j.data.length) waitUntil(kv.put(mkey, body)); } catch (e) {} }
  const keep = frozen && complete(p, body);
  const res = json(body, 200, `public, max-age=${ttlFor(p, keep)}`);
  waitUntil(cache.put(cacheKey, res.clone()));
  if (keep && kv) waitUntil(kv.put("hl:" + p, body));
  return res;
}
