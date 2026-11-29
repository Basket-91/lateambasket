import { spa } from "./_lib/spa.js";
export const onRequestGet = ctx => spa(ctx, { title: "Statistiques NBA : meilleurs marqueurs et leaders — La Team Basket", description: "Les leaders de la saison NBA : points, rebonds, passes, interceptions et contres.", path: "/statistiques" });
