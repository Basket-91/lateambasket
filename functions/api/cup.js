// NBA Cup : résultats de l'édition en cours conservés dans la base (KV "STATS", clé cup:<édition>)
//  - un match terminé est enregistré UNE fois puis servi depuis la base pour tous les visiteurs (jamais redemandé à l'API)
//  - l'API BallDontLie n'est interrogée (1 requête) que si un match du jour ou de la veille n'est pas encore terminé,
//    et au plus une fois toutes les 60 s quel que soit le nombre de visiteurs
//  - les éditions passées sont dans cup.json (fichier statique), jamais redemandées
const BASE = "https://api.balldontlie.io/v1/games";
const ORDER = ["E1", "E2", "W1", "W2", "ES", "WS", "F"];
const etDay = ms => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(ms));
const J = (o, cc) => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json", "Cache-Control": cc } });

const nodes = ed => ({ E1: ed.east.qf[0], E2: ed.east.qf[1], ES: ed.east.sf, W1: ed.west.qf[0], W2: ed.west.qf[1], WS: ed.west.sf, F: ed.final });
function link(N, res) {
  const win = k => { const r = res[k], n = N[k]; return r && r.fin && n.a && n.b ? (r.sa > r.sb ? n.a : n.b) : null; };
  N.ES.a = win("E1"); N.ES.b = win("E2"); N.WS.a = win("W1"); N.WS.b = win("W2"); N.F.a = win("ES"); N.F.b = win("WS");
}

export async function onRequestGet({ request, env, waitUntil }) {
  let data;
  try { const r = await env.ASSETS.fetch(new Request(new URL("/cup.json", request.url))); data = await r.json(); } catch (e) { return J({ res: {}, live: {} }, "no-store"); }
  const key = Object.keys(data.editions).find(k => data.editions[k].current);
  if (!key) return J({ res: {}, live: {} }, "public, max-age=3600");
  const ed = data.editions[key], kv = env.STATS, kvKey = "cup:" + ed.label;
  const N = nodes(ed);
  let rec = null; try { rec = kv && await kv.get(kvKey, "json"); } catch (e) {}
  rec = rec || { t: 0, res: {} };
  const res = rec.res, live = {};
  link(N, res);

  const tomorrow = etDay(Date.now() + 864e5);
  const pending = () => ORDER.filter(k => N[k].a && N[k].b && !(res[k] && res[k].fin) && (N[k].dates || [])[0] <= tomorrow);
  let need = pending();

  if (need.length && env.BALLDONTLIE_KEY && Date.now() - (rec.t || 0) > 60000) {
    if (kv) { rec.t = Date.now(); try { await kv.put(kvKey, JSON.stringify(rec)); } catch (e) {} }   // verrou : un seul visiteur interroge l'API
    try {
      const all = ORDER.flatMap(k => N[k].dates || []).sort();
      const u = new URL(BASE); u.searchParams.set("start_date", all[0]); u.searchParams.set("end_date", all[all.length - 1]); u.searchParams.set("per_page", "100");
      const r = await fetch(u, { headers: { Authorization: env.BALLDONTLIE_KEY } });
      if (r.ok) {
        const games = (await r.json()).data || [];
        let changed = false;
        for (const k of ORDER) {
          link(N, res); const n = N[k]; if (!n.a || !n.b || (res[k] && res[k].fin)) continue;
          const g = games.find(x => { const h = x.home_team.abbreviation, a = x.visitor_team.abbreviation, d = String(x.date).slice(0, 10); return ((h === n.a && a === n.b) || (h === n.b && a === n.a)) && (n.dates || []).includes(d); });
          if (!g) continue;
          const homeA = g.home_team.abbreviation === n.a, sa = homeA ? g.home_team_score : g.visitor_team_score, sb = homeA ? g.visitor_team_score : g.home_team_score;
          if (/final/i.test(String(g.status || ""))) { res[k] = { fin: true, sa, sb, id: g.id, raw: g }; changed = true; }
          else if (!/^\d{4}-\d{2}-\d{2}T/.test(String(g.status || ""))) live[k] = { sa, sb, id: g.id, raw: g };   // en cours : non conservé
        }
        link(N, res);
        if (changed && kv) { rec.t = Date.now(); try { await kv.put(kvKey, JSON.stringify({ t: rec.t, res })); } catch (e) {} }
        need = pending();
      }
    } catch (e) {}
  }
  const done = !!(res.F && res.F.fin);
  return J({ res, live, done }, done ? "public, max-age=3600" : need.length ? "public, max-age=30" : "public, max-age=120");
}
