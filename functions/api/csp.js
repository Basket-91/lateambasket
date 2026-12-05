// Réception des alertes de la politique de sécurité (CSP) en mode test : on garde les 30 dernières alertes distinctes.
export async function onRequestPost({ request, env }) {
  try {
    const t = (await request.text()).slice(0, 4000), j = JSON.parse(t), r = j["csp-report"] || j;
    const e = { d: String(r["effective-directive"] || r["violated-directive"] || "").slice(0, 60), u: String(r["blocked-uri"] || "").slice(0, 160), p: String(r["document-uri"] || "").replace(/^https?:\/\/[^/]+/, "").slice(0, 120) };
    if (env.STATS && e.d) {
      const l = (await env.STATS.get("csp:reports", "json")) || [];
      if (l.length < 30 && !l.some(x => x.d === e.d && x.u === e.u)) { l.push(e); await env.STATS.put("csp:reports", JSON.stringify(l)); }
    }
  } catch (e) {}
  return new Response(null, { status: 204 });
}
