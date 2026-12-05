// Mini-Markdown sûr (tout le HTML saisi est échappé) : | tableau | (1re ligne = en-têtes), ## titre, ### sous-titre, - liste, > citation, **gras**, *italique*, [texte](lien)
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function inline(s) {
  s = esc(s);
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*(?!\s)([^*]+?)\*(?!\*)/g, "$1<em>$2</em>");
  return s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, (m, t, u) => `<a href="${u}"${u[0] === "/" ? "" : ' rel="noopener nofollow" target="_blank"'}>${t}</a>`);
}
const IMG_OK = /^https:\/\/((?:upload|thumb)\.wikimedia\.org|images\.pexels\.com|api\.openverse\.org)\//;
const HOSTS = { "instagram.com": "Instagram", "tiktok.com": "TikTok", "x.com": "X", "twitter.com": "X", "facebook.com": "Facebook", "fb.watch": "Facebook", "dailymotion.com": "Dailymotion", "twitch.tv": "Twitch" };
function embed(u) {
  let url; try { url = new URL(u); } catch (e) { return ""; }
  const h = url.hostname.replace(/^(www|m)\./, ""); let id = null;
  if (h === "youtu.be") id = url.pathname.slice(1).split("/")[0];
  else if (h === "youtube.com" || h === "music.youtube.com") id = url.searchParams.get("v") || (url.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/) || [])[1];
  if (id && /^[\w-]{6,15}$/.test(id)) return `<div class="vid${url.pathname.startsWith("/shorts/") ? " vid-v" : ""}"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Vidéo YouTube" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  if (h === "vimeo.com") { const v = url.pathname.match(/\/(\d{5,12})/); if (v) return `<div class="vid"><iframe src="https://player.vimeo.com/video/${v[1]}" title="Vidéo Vimeo" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>`; }
  const name = HOSTS[h] || h;
  return `<a class="vid-card" href="${esc(url.href)}" rel="noopener nofollow" target="_blank"><span>▶ Voir la vidéo sur ${esc(name)}</span><small>${esc(h)}</small></a>`;
}
export function md(src) {
  const out = []; let list = null, para = [], tbl = null;
  const flushP = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
  const flushL = () => { if (list) { out.push(`<ul>${list.map(i => `<li>${inline(i)}</li>`).join("")}</ul>`); list = null; } };
  const flushT = () => {
    if (!tbl) return;
    const rows = tbl.filter(r => !r.every(c => /^:?-{2,}:?$/.test(c))), cell = (t, c) => `<${t}>${inline(c)}</${t}>`;
    if (rows.length) out.push(`<div class="table-wrap"><table class="art-table"><thead><tr>${rows[0].map(c => cell("th", c)).join("")}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => cell("td", c)).join("")}</tr>`).join("")}</tbody></table></div>`);
    tbl = null;
  };
  for (const raw of String(src || "").replace(/\r/g, "").split("\n")) {
    const l = raw.trimEnd();
    if (!l.trim()) { flushP(); flushL(); flushT(); continue; }
    if (/^\|.*\|$/.test(l.trim())) { flushP(); flushL(); (tbl = tbl || []).push(l.trim().slice(1, -1).split("|").map(c => c.trim())); continue; }
    flushT();
    let m;
    if ((m = l.match(/^(#{2,3})\s+(.+)$/))) { flushP(); flushL(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); }
    else if ((m = l.match(/^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/)) && IMG_OK.test(m[2])) { flushP(); flushL(); out.push(`<figure class="art-img"><img src="${esc(m[2])}" alt="${esc(m[1])}" loading="lazy"><figcaption>${inline(m[1])}</figcaption></figure>`); }
    else if ((m = l.match(/^@\[video\]\((https?:\/\/[^\s)]+)\)$/))) { flushP(); flushL(); out.push(embed(m[1])); }
    else if ((m = l.match(/^[-*]\s+(.+)$/))) { flushP(); (list = list || []).push(m[1]); }
    else if ((m = l.match(/^>\s?(.*)$/))) { flushP(); flushL(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); }
    else { flushL(); para.push(l.trim()); }
  }
  flushP(); flushL(); flushT();
  return out.join("\n");
}
export const readMinutes = src => Math.max(1, Math.round(String(src || "").split(/\s+/).filter(Boolean).length / 200));
