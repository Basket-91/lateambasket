// Relais BallDontLie avec stockage en base (KV "STATS") :
//  - "final"  : données qui ne changeront plus (mois et playoffs terminés) -> enregistrées pour toujours
//               (seulement si la copie a été prise APRÈS la fin de la période : sinon elle est redemandée une fois,
//               et une copie qui contient encore des matchs non terminés est redemandée, au plus une fois par jour)
//  - "wait"   : données qui bougent chaque jour (mois en cours, playoffs en cours) -> si la copie est trop vieille, on attend
//               la version fraîche avant de répondre ; en cas d'échec, l'ancienne copie est servie et on réessaie une minute plus tard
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
  if (p.get("postseason") === "true") return seasons.length && seasons.every(y => y < cur) ? { final: true, settled: Date.UTC(Math.max(...seasons) + 1, 8, 1) } : { swr: 900, wait: true };
  if (end && end < iso(Date.now() - 2 * DAY)) return { final: true, settled: Date.parse(end) + 2 * DAY }; // plus aucun match à jouer : définitif
  if (start && start > today) return { swr: 86400 };                              // calendrier à venir : vérifié chaque jour
  if (p.has("team_ids[]") || p.has("team_ids")) return { swr: 1800 };
  if (start && end && Date.parse(end) - Date.parse(start) >= 20 * DAY) return { swr: 600, wait: true }; // mois en cours
  if (p.has("seasons[]")) return { swr: 3600 };
  return null;
}
const J = (body, cc, tag = "") => new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": cc, "X-Ltb-Store": tag } }); // X-Ltb-Store : diagnostic (onglet Réseau)
const valid = text => { try { return Array.isArray(JSON.parse(text).data); } catch (e) { return false; } };
const fetchUp = (env, target, opt) => fetch(target, { headers: { Authorization: env.BALLDONTLIE_KEY }, ...opt });

const unfinished = text => { try { return JSON.parse(text).data.some(g => !/final/i.test(String(g.status || ""))); } catch (e) { return true; } };

// Redemande les données et les enregistre. Retourne le nouveau texte, ou null en cas d'échec (l'ancienne copie reste en place, avec sa vraie date).
// Un repère d'une minute dans le cache évite que plusieurs visiteurs relancent la même requête.
async function refresh(env, kv, key, target, origin) {
  try {
    const cache = caches.default, busy = new Request(origin + "/__maj?k=" + encodeURIComponent(key));
    if (await cache.match(busy)) return null;
    await cache.put(busy, new Response("1", { headers: { "Cache-Control": "public, max-age=60" } }));
    const r = await fetchUp(env, target, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const text = await r.text();
    if (!valid(text)) return null;
    try { await kv.put(key, JSON.stringify({ t: Date.now(), body: text })); } catch (e) {}
    return text;
  } catch (e) { return null; }
}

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
      const old = pol.final ? rec.t < pol.settled || (Date.now() - rec.t > DAY && unfinished(rec.body)) : Date.now() - rec.t > pol.swr * 1000;
      if (old && (pol.final || pol.wait)) {
        const text = await refresh(env, kv, key, target, url.origin);
        return text ? J(text, "public, max-age=60", "refreshed") : J(rec.body, "public, max-age=60", "stale");
      }
      if (old) waitUntil(refresh(env, kv, key, target, url.origin)); // revérification en arrière-plan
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
