// Relais BallDontLie avec stockage en base (KV "STATS") :
//  - "final"  : données qui ne changeront plus (mois et playoffs terminés) -> enregistrées pour toujours
//  - "swr"    : données qui changent peu (effectifs, calendrier à venir, mois en cours) -> servies INSTANTANÉMENT depuis la base,
//               puis revérifiées en arrière-plan quand elles sont plus vieilles que le délai indiqué (stale-while-revalidate)
//  - sinon    : cache court de 5 minutes (scores du jour)
const ALLOWED = ["teams", "players", "games", "stats", "standings"];
const BASE = "https://api.balldontlie.io/v1/";
const DAY = 864e5, iso = ms => new Date(ms).toISOString().slice(0, 10);

function policy(path, p) {
  if (path === "teams" || path === "players") return { swr: 7 * 86400 };          // effectifs : vérifiés une fois par semaine
  if (path !== "games") return null;
  const now = new Date(), cur = now.getUTCMonth() >= 8 ? now.getUTCFullYear() : now.getUTCFullYear() - 1; // saison BDL en cours
  const seasons = p.getAll("seasons[]").map(Number), start = p.get("start_date"), end = p.get("end_date"), today = iso(Date.now());
  if (p.get("postseason") === "true") return seasons.length && seasons.every(y => y < cur) ? { final: true } : { swr: 900 };
  if (end && end < iso(Date.now() - 2 * DAY)) return { final: true };            // plus aucun match à jouer : définitif
  if (start && start > today) return { swr: 7 * 86400 };                          // calendrier à venir : vérifié chaque semaine
  if (p.has("team_ids[]") || p.has("team_ids")) return { swr: 1800 };
  if (start && end && Date.parse(end) - Date.parse(start) >= 20 * DAY) return { swr: 600 }; // mois en cours
  if (p.has("seasons[]")) return { swr: 3600 };
  return null;
}
const J = (body, cc, tag = "") => new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": cc, "X-Ltb-Store": tag } }); // X-Ltb-Store : diagnostic (onglet Réseau)
const valid = text => { try { return Array.isArray(JSON.parse(text).data); } catch (e) { return false; } };
const fetchUp = (env, target) => fetch(target, { headers: { Authorization: env.BALLDONTLIE_KEY } });

export async function onRequestGet({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const path = url.searchParams.get("path");
  if (!ALLOWED.includes(path)) return new Response(JSON.stringify({ error: "endpoint non autorisé" }), { status: 400 });

  const target = new URL(BASE + path);
  for (const [k, v] of url.searchParams) if (k !== "path") target.searchParams.append(k, v);

  const kv = env.STATS, pol = policy(path, url.searchParams), key = "bdl2:" + url.search;
  if (pol && kv && key.length < 500) {
    const rec = await kv.get(key, "json");
    if (rec && rec.body) {
      if (!pol.final && Date.now() - rec.t > pol.swr * 1000) {
        waitUntil((async () => {                              // revérification en arrière-plan
          await kv.put(key, JSON.stringify({ t: Date.now(), body: rec.body }));   // évite que plusieurs visiteurs la relancent
          const r = await fetchUp(env, target);
          if (r.ok) { const text = await r.text(); if (valid(text)) await kv.put(key, JSON.stringify({ t: Date.now(), body: text })); }
        })());
      }
      return J(rec.body, "public, max-age=60", pol.final ? "hit-final" : "hit");
    }
    const r = await fetchUp(env, target);
    if (!r.ok) return new Response(r.body, { status: r.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
    const text = await r.text();
    let tag = "miss-invalid";
    if (valid(text)) { try { await kv.put(key, JSON.stringify({ t: Date.now(), body: text })); tag = "miss-saved"; } catch (e) { tag = "miss-WRITE-FAILED"; } }
    return J(text, "public, max-age=60", tag);
  }

  // Cache court partagé (scores du jour)
  const cache = caches.default, cacheKey = new Request(url.toString());
  const cached = await cache.match(cacheKey);
  if (cached) return cached;
  const why = !kv ? "no-kv-binding" : !pol ? "no-policy" : "key-too-long";
  const upstream = await fetchUp(env, target);
  const res = new Response(upstream.body, { status: upstream.status, headers: { "Content-Type": "application/json", "Cache-Control": upstream.ok ? "public, max-age=300" : "no-store", "X-Ltb-Store": "edge-" + why } });
  if (upstream.ok) waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}
