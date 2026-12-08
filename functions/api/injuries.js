// Joueurs blessés : liste publique d'ESPN (sans clé), mise en forme et traduite, conservée dans KV (clé inj:data).
// Rafraîchie au plus toutes les 6 h ; si ESPN ne répond pas, la dernière liste connue est resservie.
const SRC = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/injuries";
const FRESH = 6 * 36e5;
const J = (o, st = 200, cc = "public, max-age=900") => new Response(JSON.stringify(o), { status: st, headers: { "Content-Type": "application/json", "Cache-Control": cc } });

const BODY = { knee: "genou", ankle: "cheville", hamstring: "ischio-jambiers", back: "dos", foot: "pied", hip: "hanche", shoulder: "épaule", calf: "mollet", achilles: "tendon d'Achille", wrist: "poignet", thigh: "cuisse", groin: "aine", illness: "maladie", concussion: "commotion", quadricep: "quadriceps", quadriceps: "quadriceps", elbow: "coude", finger: "doigt", hand: "main", toe: "orteil", rib: "côtes", ribs: "côtes", neck: "cou", heel: "talon", leg: "jambe", head: "tête", eye: "œil", thumb: "pouce", arm: "bras", forearm: "avant-bras", shin: "tibia", glute: "fessier", abdomen: "abdomen", chest: "poitrine", face: "visage", nose: "nez", jaw: "mâchoire", ligament: "ligament", knees: "genoux", personal: "raison personnelle", rest: "repos", suspension: "suspension", "load management": "gestion de la charge", "g league": "G League", undisclosed: "non précisé", other: "autre" };
const KIND = { soreness: "douleur", sprain: "entorse", strain: "élongation", surgery: "opération", fracture: "fracture", tendinitis: "tendinite", tendinopathy: "tendinopathie", contusion: "contusion", bruise: "contusion", inflammation: "inflammation", tear: "déchirure", rehab: "rééducation", management: "gestion", recovery: "récupération", irritation: "irritation", spasm: "spasmes", spasms: "spasmes", concussion: "commotion", swelling: "gonflement", dislocation: "luxation", infection: "infection", tightness: "raideur", "stress reaction": "réaction de stress", "stress fracture": "fracture de fatigue", impingement: "conflit articulaire", laceration: "coupure", fatigue: "fatigue", cramps: "crampes" };
const SIDE = { left: "gauche", right: "droit" };
const lo = s => String(s || "").trim().toLowerCase();

export function statusOf(s) {
  const t = lo(s);
  if (/season/.test(t)) return { st: "Absent pour la saison", r: 0 };
  if (/suspen/.test(t)) return { st: "Suspendu", r: 1 };
  if (/^out/.test(t)) return { st: "Absent", r: 1 };
  if (/day/.test(t) || /question/.test(t) || /doubt/.test(t)) return { st: "Incertain", r: 2 };
  if (/prob/.test(t)) return { st: "Probable", r: 3 };
  return { st: s ? String(s) : "—", r: 4 };
}
export function nature(d) {
  d = d || {};
  const body = BODY[lo(d.type)] || (d.type ? lo(d.type) : ""), kind = KIND[lo(d.detail)] || (d.detail && lo(d.detail) !== "injury" ? lo(d.detail) : ""), side = SIDE[lo(d.side)] || "";
  let t = [body && body.charAt(0).toUpperCase() + body.slice(1), side].filter(Boolean).join(" ");
  if (kind) t = t ? `${t} · ${kind}` : kind.charAt(0).toUpperCase() + kind.slice(1);
  return t || "Non communiqué";
}
const isoDay = v => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(v || "")); return m ? m[1] : ""; };

export function slim(j) {
  const rows = [];
  for (const t of (j && j.injuries) || []) {
    for (const x of t.injuries || []) {
      const a = x.athlete || {}, d = x.details || {}, s = statusOf(x.status);
      const pos = a.position && (a.position.abbreviation || a.position.displayName) || (typeof a.position === "string" ? a.position : "");
      rows.push({ n: a.displayName || [a.firstName, a.lastName].filter(Boolean).join(" "), tm: t.displayName || (a.team && a.team.displayName) || "", ab: (a.team && a.team.abbreviation) || "", pos: pos || "", st: s.st, r: s.r, ty: nature(d), rd: isoDay(d.returnDate), d: isoDay(x.date), c: x.shortComment || "" });
    }
  }
  return rows.filter(r => r.n);
}

export async function onRequestGet({ env, waitUntil }) {
  const kv = env.STATS; let cached = null;
  try { cached = kv && await kv.get("inj:data", "json"); } catch (e) {}
  if (cached && Date.now() - cached.t < FRESH) return J(cached);
  try {
    const c = new AbortController(), to = setTimeout(() => c.abort(), 9000);
    const r = await fetch(SRC, { signal: c.signal, headers: { Accept: "application/json" } }); clearTimeout(to);
    if (!r.ok) throw new Error("espn " + r.status);
    const rows = slim(await r.json());
    if (!rows.length && cached) return J(cached);
    const out = { t: Date.now(), rows };
    if (kv) { try { await kv.put("inj:data", JSON.stringify(out)); } catch (e) {} }
    return J(out);
  } catch (e) {
    if (cached) return J(cached, 200, "public, max-age=300");
    return J({ error: "indisponible", rows: [] }, 503, "no-store");
  }
}
