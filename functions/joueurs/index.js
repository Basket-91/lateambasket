import { spa } from "../_lib/spa.js";
export const onRequestGet = ctx => spa(ctx, { title: "Joueurs NBA : statistiques de la saison — La Team Basket", description: "Les statistiques de tous les joueurs NBA : points, rebonds, passes, interceptions et contres par match.", path: "/joueurs" });
