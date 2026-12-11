import { spa } from "./_lib/spa.js";
import { standings, homeRows, newsCards, featureCard } from "./_lib/ssr.js";
export const onRequestGet = ctx => spa(ctx, { title: "La Team Basket — L'actu NBA, au quotidien", description: "L'actu NBA au quotidien : scores de la nuit, classement, calendrier, statistiques, NBA Cup, playoffs et programme TV des matchs diffusés en France.", path: "/", page: "home", inject: async (h, { request, env }) => {
  const [news, d, feat] = await Promise.all([newsCards(env), standings(request, env), featureCard(env)]);
  if (feat) h = h.replace(/<article class="feature-card">[\s\S]*?<\/article>/, () => feat);
  if (news) h = h.replace('<div class="news-grid" id="news-grid"></div>', `<div class="news-grid" id="news-grid">${news}</div>`);
  if (d) h = h.replace('<div id="home-standings"><div class="loading">Chargement…</div></div>', `<div id="home-standings">${homeRows(d.West)}</div>`);
  return h;
} });
