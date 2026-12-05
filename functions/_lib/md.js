// Mini-Markdown sûr (tout le HTML saisi est échappé) : | tableau | (1re ligne = en-têtes), ## titre, ### sous-titre, - liste, > citation, **gras**, *italique*, [texte](lien)
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function inline(s) {
  s = esc(s);
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*(?!\s)([^*]+?)\*(?!\*)/g, "$1<em>$2</em>");
  return s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, (m, t, u) => `<a href="${u}"${u[0] === "/" ? "" : ' rel="noopener nofollow" target="_blank"'}>${t}</a>`);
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
    else if ((m = l.match(/^[-*]\s+(.+)$/))) { flushP(); (list = list || []).push(m[1]); }
    else if ((m = l.match(/^>\s?(.*)$/))) { flushP(); flushL(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); }
    else { flushL(); para.push(l.trim()); }
  }
  flushP(); flushL(); flushT();
  return out.join("\n");
}
export const readMinutes = src => Math.max(1, Math.round(String(src || "").split(/\s+/).filter(Boolean).length / 200));
