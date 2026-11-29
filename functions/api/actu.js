import { listArticles } from "../_lib/store.js";
export const onRequestGet = async ({ env }) => new Response(JSON.stringify((await listArticles(env)).slice(0, 3).map(({ slug, cat, date, title, desc }) => ({ slug, cat, date, title, desc }))), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=120" } });
