// Réception du compteur anonyme (voir _lib/hits.js). Corps : "1" = nouvelle visite, "0" = page suivante.
import { recordHit } from "../_lib/hits.js";
export async function onRequestPost({ request, env, waitUntil }) {
  let t = ""; try { t = (await request.text()).slice(0, 2); } catch (e) {}
  const p = recordHit(env, request, t === "1").catch(() => {});
  if (waitUntil) waitUntil(p); else await p;
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
