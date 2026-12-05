// Sert l'application (index.html) pour une adresse d'onglet, avec titre/description/canonical propres à l'onglet (utile pour Google).
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
export async function spa({ request, env }, { title, description, path, inject, page }) {
  const res = await env.ASSETS.fetch(new Request(new URL("/", request.url)));
  let h = await res.text();
  h = h.replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1https://lateambasket.com${path}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(description)}"`);
  if (page && page !== "home") h = h.replace('<section class="page active" id="page-home">', '<section class="page" id="page-home">').replace(`<section class="page" id="page-${page}">`, `<section class="page active" id="page-${page}">`);
  if (inject) { try { h = await inject(h, { request, env }); } catch (e) {} }
  return new Response(h, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
