// Archive des feuilles de match.
//  GET  /api/archive?id=<id match BallDontLie>  -> feuille compacte (404 si pas encore archivée)
//  POST /api/archive                            -> déclenche un passage d'archivage (limité, verrouillé, plafonné par jour)
import { runArchive } from "../_lib/archive.js";
const J = (o, st, cc) => new Response(JSON.stringify(o), { status: st || 200, headers: { "Content-Type": "application/json", "Cache-Control": cc || "no-store" } });

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^\d{1,10}$/.test(id) || !env.STATS) return J({ error: "introuvable" }, 404);
  let rec = null; try { rec = await env.STATS.get("box:" + id, "json"); } catch (e) {}
  if (!rec) return J({ error: "introuvable" }, 404);
  return J(rec, 200, "public, max-age=3600");
}

export async function onRequestPost({ request, env, waitUntil }) {
  let cup = null;
  try { const r = await env.ASSETS.fetch(new Request(new URL("/cup.json", request.url))); cup = await r.json(); } catch (e) {}
  const job = runArchive(env, cup).catch(e => ({ error: String(e && e.message || e) }));
  const dbg = new URL(request.url).searchParams.get("debug");
  if (dbg && env.ADMIN_PASSWORD && request.headers.get("x-admin-password") === env.ADMIN_PASSWORD) return J(await job);
  waitUntil(job);
  return J({ ok: true }, 202);
}
