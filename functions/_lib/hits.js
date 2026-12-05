// Compteur de fréquentation 100 % anonyme : aucun cookie, aucune adresse IP, aucun identifiant enregistré.
// On incrémente seulement trois nombres par jour dans la base D1 (binding "DB") : visites et pages vues.
//  - visite     = arrivée sur le site (depuis un autre site, un moteur de recherche ou une saisie directe)
//  - page vue   = chaque chargement de page
const day = (ms = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(ms));
let ready = false;
async function ensure(db) { if (ready) return; await db.prepare("CREATE TABLE IF NOT EXISTS hits (day TEXT PRIMARY KEY, visits INTEGER NOT NULL DEFAULT 0, views INTEGER NOT NULL DEFAULT 0)").run(); ready = true; }
const BOT = /bot|crawl|spider|slurp|bing|facebookexternal|headless|lighthouse|monitor|preview|python|curl|wget|httpclient|go-http|node-fetch|axios|java\//i;

export async function recordHit(env, request, isVisit) {
  if (!env.DB) return;
  const ua = request.headers.get("user-agent") || ""; if (!ua || BOT.test(ua)) return;
  const sfs = request.headers.get("sec-fetch-site"); if (sfs && sfs !== "same-origin") return;
  await ensure(env.DB);
  await env.DB.prepare("INSERT INTO hits (day, visits, views) VALUES (?1, ?2, 1) ON CONFLICT(day) DO UPDATE SET visits = visits + ?2, views = views + 1").bind(day(), isVisit ? 1 : 0).run();
}

export async function getStats(env) {
  if (!env.DB) return { configured: false };
  try {
    await ensure(env.DB);
    const t = day(), m = t.slice(0, 7), y = t.slice(0, 4);
    const q = (where, ...a) => env.DB.prepare("SELECT COALESCE(SUM(visits),0) v, MIN(day) d FROM hits" + where).bind(...a).first();
    const [d, mo, ye, to] = await Promise.all([q(" WHERE day = ?1", t), q(" WHERE day LIKE ?1", m + "%"), q(" WHERE day LIKE ?1", y + "%"), q("")]);
    return { configured: true, day: d.v, month: mo.v, year: ye.v, total: to.v, since: to.d || t };
  } catch (e) { return { configured: true, error: e.message }; }
}
