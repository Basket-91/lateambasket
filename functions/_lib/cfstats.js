// Fréquentation : statistiques agrégées fournies par Cloudflare (aucun cookie, aucun suivi individuel).
// Variables Cloudflare requises : CF_API_TOKEN (jeton « Analytics : Lecture ») et CF_ZONE_ID.
// Les totaux journaliers sont conservés dans le KV (stats:archive) pour que le « Total » dépasse la durée de rétention de Cloudflare.
const Q = "query($z:String!,$a:Date!,$b:Date!){viewer{zones(filter:{zoneTag:$z}){httpRequests1dGroups(limit:1000,filter:{date_geq:$a,date_leq:$b},orderBy:[date_ASC]){dimensions{date} uniq{uniques} sum{pageViews}}}}}";
export async function getStats(env) {
  if (!env.CF_API_TOKEN || !env.CF_ZONE_ID) return { configured: false };
  const now = new Date(), iso = d => d.toISOString().slice(0, 10), from = iso(new Date(now.getTime() - 360 * 864e5)), to = iso(now);
  let rows;
  try {
    const r = await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { Authorization: "Bearer " + env.CF_API_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ query: Q, variables: { z: env.CF_ZONE_ID, a: from, b: to } }) });
    const j = await r.json();
    if (j.errors && j.errors.length) return { configured: true, error: j.errors[0].message };
    const z = j.data && j.data.viewer && j.data.viewer.zones && j.data.viewer.zones[0];
    if (!z) return { configured: true, error: "Zone introuvable : vérifie CF_ZONE_ID et les droits du jeton." };
    rows = z.httpRequests1dGroups || [];
  } catch (e) { return { configured: true, error: e.message }; }
  let arc = {}; try { arc = (env.STATS && await env.STATS.get("stats:archive", "json")) || {}; } catch (e) {}
  let changed = false;
  for (const x of rows) { const d = x.dimensions.date, v = [x.uniq.uniques, x.sum.pageViews]; if (!arc[d] || arc[d][0] !== v[0] || arc[d][1] !== v[1]) { arc[d] = v; changed = true; } }
  if (changed && env.STATS) { try { await env.STATS.put("stats:archive", JSON.stringify(arc)); } catch (e) {} }
  const today = iso(now), m = today.slice(0, 7), y = today.slice(0, 4), sum = f => Object.entries(arc).filter(([d]) => f(d)).reduce((t, [, v]) => t + v[0], 0);
  return { configured: true, day: sum(d => d === today), month: sum(d => d.startsWith(m)), year: sum(d => d.startsWith(y)), total: sum(() => true), since: Object.keys(arc).sort()[0] || today };
}
