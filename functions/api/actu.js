import { sorted } from "../_lib/articles.js";
export const onRequestGet = () => new Response(JSON.stringify(sorted().map(({ slug, cat, date, title, desc }) => ({ slug, cat, date, title, desc }))), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=600" } });
