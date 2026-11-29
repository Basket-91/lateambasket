const ALLOWED = ["teams", "players", "games", "stats", "standings"];
const BASE = "https://api.balldontlie.io/v1/";

// Durée de cache (en secondes) selon le type de données
function ttlFor(path, params) {
  if (path === "teams" || path === "players") return 86400;      // change rarement
  if (params.get("postseason") === "true") return 3600;           // playoffs
  const end = params.get("end_date");                              // mois entièrement passé : ne change plus
  if (path === "games" && end && end < new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)) return 604800;
  if (path === "games" && params.has("seasons[]")) return 900;    // saison complète
  return 300;                                                     // scores du jour : 5 minutes
}

// Données qui ne changeront plus : playoffs des saisons terminées, mois de calendrier clos depuis plus de 30 jours
function isFinal(path, params) {
  if (path !== "games") return false;
  const now = new Date(), cur = now.getUTCMonth() >= 8 ? now.getUTCFullYear() : now.getUTCFullYear() - 1; // saison BDL en cours
  const seasons = params.getAll("seasons[]").map(Number);
  if (params.get("postseason") === "true" && seasons.length && seasons.every(y => y < cur)) return true;
  const end = params.get("end_date");
  return !!end && end < new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
}

export async function onRequestGet({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const path = url.searchParams.get("path");
  if (!ALLOWED.includes(path)) {
    return new Response(JSON.stringify({ error: "endpoint non autorisé" }), { status: 400 });
  }

  // Stockage permanent (KV STATS) des données définitives
  const kv = env.STATS, final = !!kv && isFinal(path, url.searchParams), fkey = "bdl:" + url.search;
  if (final && fkey.length < 500) {
    const stored = await kv.get(fkey);
    if (stored) return new Response(stored, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=86400" } });
  }

  // Cache partagé entre tous les visiteurs
  const cache = caches.default;
  const cacheKey = new Request(url.toString());
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  // On transmet tous les paramètres sauf "path"
  const target = new URL(BASE + path);
  for (const [k, v] of url.searchParams) if (k !== "path") target.searchParams.append(k, v);

  const upstream = await fetch(target, { headers: { Authorization: env.BALLDONTLIE_KEY } });
  if (upstream.ok && final && fkey.length < 500) {
    const text = await upstream.text();
    try { if (Array.isArray(JSON.parse(text).data)) waitUntil(kv.put(fkey, text)); } catch (e) {}
    return new Response(text, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=86400" } });
  }
  const ttl = ttlFor(path, url.searchParams);
  const res = new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": upstream.ok ? `public, max-age=${ttl}` : "no-store",
    },
  });
  if (upstream.ok) waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}
