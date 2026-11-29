// Articles de La Team Basket. Pour en ajouter : copie un bloc, change slug/date/titre/corps.
// slug = adresse (/actu/<slug>) ; date au format AAAA-MM-JJ ; body en HTML simple (<p>, <h2>, <ul>, <a>).
export const ARTICLES = [
  {
    slug: "knicks-champions-nba-2026-retour-sur-la-finale",
    cat: "RETOUR SUR", date: "2026-11-29", read: 4,
    title: "Knicks champions NBA 2026 : retour sur une finale à suspense",
    desc: "New York bat San Antonio 4-1 et décroche son premier titre depuis 1973. Ce qu'il faut retenir d'une finale décidée dans les dernières minutes.",
    body: `<p>Cinquante-trois ans d'attente. Les New York Knicks ont remporté le titre NBA 2026 en battant les San Antonio Spurs <strong>4 victoires à 1</strong>, au bout d'une finale où presque tous les matchs se sont décidés dans les cinq dernières minutes. C'est le troisième titre de l'histoire de la franchise, après 1970 et 1973.</p>
<h2>Brunson, homme des fins de match</h2>
<p>Jalen Brunson est élu MVP des finales (trophée Bill Russell). Il a signé un record pour les Knicks en finale avec <strong>45 points</strong> lors du match 5, remporté à l'extérieur pour boucler la série. Il a aussi pris les tirs importants : un tir à trois points en coin pour reprendre l'avantage dans le match 1, puis le lancer franc de la victoire à 9,5 secondes de la fin du match 2.</p>
<h2>Des remontées à répétition</h2>
<p>Le scénario s'est répété : les Spurs, portés par Victor Wembanyama et Dylan Harper, ont dominé les premiers quart-temps (+57 points cumulés sur les cinq premières périodes), mais New York a effacé des écarts à deux chiffres dans chaque match. Au match 4, San Antonio a mené de 29 points avant de s'incliner sur un tip-in d'OG Anunoby. Sur l'ensemble des playoffs, les Knicks affichent un bilan de 6 victoires pour 2 défaites quand ils étaient menés de 10 points ou plus.</p>
<h2>La défense, l'autre clé</h2>
<p>New York a été la meilleure défense des playoffs (104,5 points encaissés pour 100 possessions) et a particulièrement serré la vis en fin de match : 92 points encaissés pour 100 possessions dans le « clutch ». Les adversaires n'ont réussi que 4 tirs à trois points sur 19 tentés dans ces moments.</p>
<h2>Et pour les Spurs ?</h2>
<p>Malgré la défaite, la saison de San Antonio reste marquante : c'était la première campagne de playoffs de ce groupe, qui a notamment sorti le tenant du titre, Oklahoma City, lors d'un match 7 disputé à l'extérieur en finale de conférence. Les chiffres de ce début de saison 2026-27 montrent d'ailleurs que les Spurs restent un candidat sérieux.</p>
<p>Retrouve tous les tableaux et les feuilles de match de la série dans l'onglet <a href="/playoffs">Playoffs</a>.</p>`,
    sources: [["NBA.com : The 2026 NBA Finals prove historically clutch", "https://www.nba.com/news/2026-nba-finals-prove-historically-clutch"]],
  },
  {
    slug: "premier-mois-nba-2026-27-5-choses-a-retenir",
    cat: "ANALYSE", date: "2026-11-29", read: 4,
    title: "Premier mois de la saison NBA 2026-27 : 5 choses à retenir",
    desc: "Dončić en MVP, Wembanyama dominant en défense, les surprises Memphis et Philadelphie : le bilan d'un mois de compétition.",
    body: `<p>Un mois de saison régulière, et déjà plusieurs tendances nettes. Voici cinq enseignements, d'après le bilan publié par CBS Sports le 20 novembre et les statistiques de notre site.</p>
<h2>1. Luka Dončić, favori au MVP</h2>
<p>Quatre des six chroniqueurs de CBS Sports mettent Dončić en tête de la course au MVP. Il tourne à plus de 36 points par match, avec plus de sept rebonds et sept passes, pour des Lakers qui ont démarré 13 victoires pour 3 défaites. Tu peux suivre son évolution dans l'onglet <a href="/statistiques">Statistiques</a>.</p>
<h2>2. Wembanyama, un impact défensif énorme</h2>
<p>Les deux autres votes vont à Victor Wembanyama : environ 4 contres par match, un double-double de 28 points à plus de 53 % aux tirs, et une défense des Spurs à 98,7 points encaissés pour 100 possessions avec lui sur le terrain, contre 123,4 sans lui.</p>
<h2>3. Yaxel Lendeborg, rookie du mois</h2>
<p>Cinq des six votes lui reviennent. Il est deuxième parmi les rookies au scoring et aux rebonds, avec 37,2 % à trois points. Darius Acuff Jr. a reçu l'autre voix, avec 26 points et 7 rebonds de moyenne dans une équipe de Sacramento en difficulté.</p>
<h2>4. Les surprises : Memphis et Philadelphie</h2>
<p>Les Grizzlies ont démarré 12-4, avec la meilleure attaque de la ligue (121,2 points pour 100 possessions) au moment du bilan, mais aussi le calendrier le plus facile jusque-là. Les 76ers affichaient 13-3, dont un 11-0 dans les matchs serrés, un chiffre qu'il sera difficile de maintenir. À Minnesota, la défense est devenue la meilleure de la ligue après la blessure d'Anthony Edwards.</p>
<h2>5. Les Spurs, favoris à l'Ouest</h2>
<p>Pour le titre, cinq chroniqueurs sur six désignent San Antonio, aidé par les blessures qui touchent Oklahoma City. À l'Est, Philadelphie, Boston et les Knicks, champions en titre, sont cités.</p>
<p>Suis le <a href="/classement">classement</a> en direct pour voir si ces tendances se confirment.</p>
<p><em>Chiffres au 20 novembre, selon CBS Sports. Ils évoluent à chaque match.</em></p>`,
    sources: [["CBS Sports : NBA One-Month Superlatives", "https://www.cbssports.com/nba/news/nba-one-month-superlatives-mvp-rookie-surprise-title-predictions/"]],
  },
  {
    slug: "ou-regarder-la-nba-en-france-2026-27",
    cat: "GUIDE", date: "2026-11-29", read: 3,
    title: "Où regarder la NBA en France en 2026-27 : beIN SPORTS, Prime Video, League Pass",
    desc: "Les trois façons de suivre la NBA en France cette saison, et comment savoir quel match passe où.",
    body: `<p>Regarder la NBA en direct en France se fait par trois portes d'entrée. Chacune a sa logique.</p>
<h2>beIN SPORTS</h2>
<p>La chaîne diffuse plusieurs matchs par semaine, jusqu'à neuf selon les périodes. Son programme est annoncé <strong>semaine par semaine</strong> : il faut donc patienter environ une semaine pour connaître les rencontres choisies.</p>
<h2>Prime Video</h2>
<p>Amazon a prévu une sélection de matchs sur la saison, dont le programme est connu à l'avance. C'est le plus simple pour planifier ses soirées (ou ses nuits).</p>
<h2>NBA League Pass</h2>
<p>L'abonnement officiel de la ligue permet de suivre tous les matchs, en direct ou en replay. C'est l'option des fans qui veulent voir leur équipe favorite chaque soir, y compris quand elle n'est pas à la télévision.</p>
<h2>Les horaires</h2>
<p>Avec le décalage horaire, la plupart des matchs sont joués entre minuit et cinq heures du matin en France. Pour comprendre pourquoi, lis <a href="/actu/pourquoi-les-matchs-nba-sont-la-nuit-en-france">notre explication sur les fuseaux horaires</a>.</p>
<h2>Savoir quel match passe où</h2>
<p>Notre page <a href="/programme-tv">Programme TV</a> liste les matchs diffusés sur beIN SPORTS et Prime Video, jour par jour, à l'heure de Paris. Elle est mise à jour chaque semaine.</p>
<p><em>Les programmes peuvent être modifiés par les diffuseurs : vérifie toujours sur leur guide officiel.</em></p>`,
    sources: [["NBA.com : every NBA game on Prime Video in 2026-27", "https://www.nba.com/news/every-nba-game-on-prime-video-in-2026-27"], ["Basket USA : matchs sur Prime Video", "https://www.basketusa.com/news/952020/quels-matchs-nba-seront-diffuses-sur-prime-video-cette-saison/"]],
  },
  {
    slug: "comment-lire-une-feuille-de-match-nba",
    cat: "GUIDE", date: "2026-11-29", read: 5,
    title: "Comment lire une feuille de match NBA : le guide des statistiques",
    desc: "Tirs, 3 points, lancers francs, passes, contres, +/- : le sens de chaque colonne d'une feuille de match et comment juger la performance d'un joueur.",
    body: `<p>Une feuille de match NBA (« box score ») résume un match en une ligne par joueur. Voici ce que signifie chaque colonne, pour lire les chiffres comme un habitué.</p>
<h2>Les colonnes de base</h2>
<ul>
<li><strong>Min</strong> : minutes jouées. Un titulaire joue souvent entre 30 et 38 minutes.</li>
<li><strong>Tirs</strong> : tirs réussis / tentés (par exemple 9/18). Le pourcentage est le premier réflexe : au-dessus de 50 %, c'est très efficace.</li>
<li><strong>3 pts</strong> : tirs à trois points réussis / tentés. Environ 36 à 37 % est une bonne moyenne de ligue.</li>
<li><strong>LF</strong> : lancers francs réussis / tentés.</li>
<li><strong>Off, Déf, Tot</strong> : rebonds offensifs, défensifs, et total.</li>
<li><strong>PD</strong> : passes décisives.</li>
<li><strong>Fte</strong> : fautes personnelles. À six, le joueur est exclu.</li>
<li><strong>Int</strong> : interceptions (ou « steals »).</li>
<li><strong>BP</strong> : balles perdues (« turnovers »).</li>
<li><strong>CT</strong> : contres.</li>
<li><strong>Pts</strong> : points marqués.</li>
</ul>
<h2>Le « +/- » : à manier avec prudence</h2>
<p>Il indique l'écart de points de l'équipe pendant que le joueur était sur le terrain. Un +15 veut dire que l'équipe a gagné de 15 points sur ses minutes. C'est utile, mais il dépend aussi des coéquipiers et des adversaires sur le terrain : sur un seul match, il dit peu de chose.</p>
<h2>Double-double et triple-double</h2>
<p>Un <strong>double-double</strong> signifie au moins 10 dans deux catégories (points, rebonds, passes, interceptions ou contres). Un <strong>triple-double</strong> en demande trois.</p>
<h2>Aller plus loin : l'efficacité</h2>
<p>Marquer 30 points ne vaut pas la même chose en 12 tirs ou en 30. Deux formules aident à comparer :</p>
<ul>
<li><strong>Pourcentage effectif</strong> : (tirs réussis + 0,5 × tirs à 3 points réussis) / tirs tentés. Il valorise les paniers à trois points.</li>
<li><strong>Vrai pourcentage de tirs</strong> : points / (2 × (tirs tentés + 0,44 × lancers francs tentés)). Il intègre aussi les lancers francs.</li>
</ul>
<h2>Les titulaires et les remplaçants</h2>
<p>Dans nos feuilles de match, les cinq titulaires sont placés en haut, avec un trait de séparation avant les remplaçants. Les joueurs qui n'ont pas joué sont indiqués à part.</p>
<p>Ouvre la feuille d'un match depuis le <a href="/calendrier">calendrier</a> ou le bandeau des scores pour t'entraîner.</p>`,
    sources: [],
  },
  {
    slug: "pourquoi-les-matchs-nba-sont-la-nuit-en-france",
    cat: "EXPLICATION", date: "2026-11-29", read: 3,
    title: "Pourquoi les matchs NBA sont diffusés la nuit en France ?",
    desc: "Décalage horaire, créneaux des matchs, côte Est et côte Ouest : pourquoi il faut veiller tard pour suivre la NBA depuis la France.",
    body: `<p>Tu l'as remarqué : une rencontre NBA commence souvent à une heure où la plupart des gens dorment. La raison est simple, c'est une affaire de géographie.</p>
<h2>Un décalage de 6 à 9 heures</h2>
<p>La France est en avance de <strong>6 heures sur New York</strong> (fuseau de l'Est) et de <strong>9 heures sur Los Angeles</strong> (fuseau du Pacifique). Pendant quelques semaines par an, quand les États-Unis et l'Europe ne changent pas d'heure à la même date, l'écart est d'une heure de moins.</p>
<h2>Les horaires des matchs</h2>
<p>En semaine, les matchs américains commencent en soirée, généralement entre 19 h et 22 h 30 heure de la côte Est. Cela donne :</p>
<ul>
<li>un match à 19 h 30 à New York commence à <strong>1 h 30</strong> en France ;</li>
<li>un match à 19 h 30 à Los Angeles commence à <strong>4 h 30</strong> du matin en France.</li>
</ul>
<h2>Les week-ends</h2>
<p>Le dimanche, la NBA programme des matchs en journée aux États-Unis. Ils tombent en début de soirée en France, ce qui les rend plus confortables à regarder. C'est aussi dans ces créneaux que les diffuseurs placent souvent leurs affiches.</p>
<h2>Comment s'y retrouver</h2>
<p>Sur La Team Basket, toutes les heures sont affichées <strong>à l'heure de Paris</strong>. La page <a href="/programme-tv">Programme TV</a> indique quel match passe sur quelle chaîne, et les résultats de la nuit sont dans le bandeau en haut de chaque page : tu peux dormir, et les retrouver au réveil.</p>`,
    sources: [],
  },
];
export const bySlug = s => ARTICLES.find(a => a.slug === s);
export const sorted = () => ARTICLES.slice().sort((a, b) => b.date.localeCompare(a.date));
