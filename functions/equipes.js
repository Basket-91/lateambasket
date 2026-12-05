import { spa } from "./_lib/spa.js";
import { standings, tableRows, teamList } from "./_lib/ssr.js";
export const onRequestGet = ctx => spa(ctx, { title: "Équipes NBA : effectifs et bilans — La Team Basket", description: "Les 30 équipes NBA, leur bilan, leur classement et leurs joueurs français.", path: "/equipes", page: "teams", inject: async h => h.replace('<div class="team-grid" id="team-grid"></div>', `<div class="team-grid" id="team-grid">${teamList()}</div>`) });
