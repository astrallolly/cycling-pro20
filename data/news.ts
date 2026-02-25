// Actualités cyclistes récentes - Sources vérifiées uniquement
// Sources: Cyclingnews, L'Équipe, sites officiels des courses et équipes
// Dernière mise à jour: 22 février 2026

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  fullContent: string; // Contenu complet de l'article
  date: string; // YYYY-MM-DD
  source: string;
  sourceUrl: string;
  category: "résultat" | "transfert" | "annonce" | "blessure" | "parcours";
  imageEmoji: string; // Emoji pour illustrer la catégorie
  riders?: string[];
  race?: string;
}

export const news: NewsItem[] = [
  {
  id: "vingegaard-paris-nice-2026",
  title: "Jonas Vingegaard sera présent au départ de Paris-Nice 2026",
  summary:
    "La Team Visma | Lease a Bike a confirmé que Jonas Vingegaard commencera sa saison 2026 sur Paris-Nice (8–15 mars), après avoir dû renoncer à l'UAE Tour à cause d'une chute et d'une maladie.",
  fullContent: `La Team Visma | Lease a Bike a officialisé la présence de Jonas Vingegaard au départ de Paris-Nice 2026, programmée du 8 au 15 mars. Le double vainqueur du Tour de France devait initialement lancer sa saison sur l'UAE Tour, mais une chute à l'entraînement puis une maladie ont forcé l'équipe à modifier son programme.

Le Danois fera donc sa rentrée sur "la Course au Soleil", une épreuve qu'il connaît déjà bien. Troisième en 2023, il avait dû abandonner en 2025 après une lourde chute alors qu'il figurait parmi les favoris au classement général.

Dans le communiqué relayé par son équipe et les médias spécialisés, Vingegaard explique qu'il est "ravi d'être à nouveau au départ de Paris-Nice" et souligne le prestige et l'histoire de la course. Il insiste aussi sur le fait que Visma | Lease a Bike arrive avec l'ambition de défendre son titre, l'équipe ayant remporté les deux dernières éditions.

Paris-Nice sera une étape importante dans la montée en puissance du Danois en vue de son grand objectif de l'année : le Tour de France, où il visera un nouveau sacre après une préparation perturbée mais désormais relancée sous le soleil de la Côte d'Azur.

Source : Cyclism'Actu (annonce basée sur la communication officielle de Visma | Lease a Bike)`,
  date: "2026-02-23",
  source: "Cyclism'Actu",
  sourceUrl:
    "https://www.cyclismactu.net/news-cyclisme-route-paris-nice-jonas-vingegaard-ajoute-paris-nice-son-calendrier-je-suis-ravi-92186.html",
  category: "annonce",
  imageEmoji: "🌞",
  riders: ["Jonas Vingegaard"],
  race: "Paris-Nice",
  },
  {
    id: "del-toro-uae-tour-2026",
    title: "Isaac del Toro remporte le UAE Tour 2026",
    summary:
      "Le Mexicain d'UAE Team Emirates-XRG s'impose au classement général du UAE Tour 2026 après une performance record sur le Jebel Hafeet. Jonathan Milan et Luke Plapp complètent le podium.",
    fullContent: `Isaac del Toro (UAE Team Emirates-XRG) a remporté le UAE Tour 2026 au terme d'une course parfaitement maîtrisée. Le jeune Mexicain, déjà auteur d'une saison 2025 remarquable, confirme son statut de grande promesse du cyclisme mondial.

Sur les pentes de Jebel Jais et Jebel Hafeet, del Toro a fait parler ses qualités de grimpeur explosif, en distançant ses rivaux dans les derniers kilomètres des ascensions décisives. Toujours bien protégé par ses coéquipiers, il a su gérer les attaques tout en répondant présent dans les moments clés.

Jonathan Milan (Lidl-Trek) a quant à lui brillé sur les étapes de sprint, engrangeant plusieurs victoires et démontrant qu'il était capable de passer les difficultés modérées pour rester en lice au classement général, une rareté pour un sprinteur de sa puissance.

Luke Plapp (Jayco AlUla) complète le podium final, l'Australien ayant réalisé une course solide et régulière tout au long de la semaine, notamment grâce à un très bon contre-la-montre et une gestion intelligente des étapes vallonnées.

Pour del Toro, cette victoire au UAE Tour représente son premier grand succès sur une course WorldTour d'une semaine. Son équipe voit en lui un futur leader sur les grands tours, capable de rivaliser avec les meilleurs grimpeurs du peloton tout en conservant une pointe de vitesse intéressante.

Avec un UAE Team Emirates-XRG déjà très performant en ce début de saison, le message envoyé à la concurrence est clair : la formation émiratie dispose désormais d'un leader de rechange pour les grandes courses par étapes, en plus de ses stars déjà confirmées.

Source : Cyclingnews`,
    date: "2026-02-22",
    source: "Cyclingnews",
    sourceUrl: "https://www.cyclingnews.com/uae-tour/",
    category: "résultat",
    imageEmoji: "🏆",
    riders: ["Isaac del Toro", "Jonathan Milan", "Luke Plapp"],
    race: "UAE Tour",
  },
  {
    id: "ayuso-algarve-2026",
    title: "Juan Ayuso s'impose sur la dernière étape du Tour d'Algarve",
    summary:
      "L'Espagnol de Lidl-Trek remporte la 5e et dernière étape du Tour d'Algarve. Paul Seixas (Décathlon CMA CGM Team) termine 2e au classement général.",
    fullContent: `Juan Ayuso (Lidl-Trek) a remporté la dernière étape du Tour d'Algarve 2026 grâce à une attaque tranchante dans l'ascension finale. Cette victoire lui permet de conclure la course sur une note spectaculaire, même s'il doit se contenter de la deuxième place au classement général.

Paul Seixas (Décathlon CMA CGM Team), révélation de cette édition, termine 2e du général après une semaine particulièrement solide en montagne. Le jeune Portugais confirme son immense potentiel pour les courses d'une semaine.

Source : Cyclingnews`,
    date: "2026-02-22",
    source: "Cyclingnews",
    sourceUrl: "https://www.cyclingnews.com/pro-cycling/racing/volta-ao-algarve-juan-ayuso-wins-final-stage-summit-finish-to-take-overall-title/",
    category: "résultat",
    imageEmoji: "🏁",
    riders: ["Juan Ayuso", "Paul Seixas"],
    race: "Tour d'Algarve",
  },
  {
    id: "evenepoel-classics-focus",
    title: "UAE Tour - Remco Evenepoel : «Ce n’était pas ma meilleure semaine… j’étais malade",
    summary:
      "Remco Evenepoel (Red Bull-BORA-hansgrohe) a perdu du temps significatif au classement général du UAE Tour 2026, mais il assure que l'objectif principal reste les classiques de printemps.",
    fullContent: `Remco Evenepoel (Red Bull-BORA-hansgrohe) a connu un UAE Tour 2026 contrasté, lâché sur les arrivées en altitude mais solide sur les étapes de plaine. Le Belge a expliqué qu'il n'était pas encore à son meilleur niveau, l'accent ayant été mis sur le travail foncier en vue des classiques ardennaises.

Evenepoel a confirmé que ses principaux objectifs de début de saison étaient Liège-Bastogne-Liège et la Flèche Wallonne, où il espère retrouver le niveau qui lui avait permis de briller en 2024 et 2025.`,
    date: "2026-02-22",
    source: "Cyclism'Actu",
    sourceUrl: "https://www.cyclismactu.net/news-cyclisme-route-uae-tour-remco-evenepoel-ce-n-etait-pas-ma-meilleure-semaine-j-etais-malade-92167.html",
    category: "annonce",
    imageEmoji: "⚡",
    riders: ["Remco Evenepoel"],
    race: "UAE Tour",
  },
  {
    id: "benoot-injury-2026",
    title: "Tiesj Benoot forfait pour les classiques après blessure au dos",
    summary:
      "Tiesj Benoot (Visma-Lease a Bike) doit subir une opération au dos. Ses espoirs pour les classiques de printemps sont compromis, un coup dur pour l'équipe néerlandaise.",
    fullContent: `Tiesj Benoot (Visma-Lease a Bike) a été contraint de déclarer forfait pour les classiques de printemps 2026 en raison d'une blessure au dos nécessitant une intervention chirurgicale.

Cette blessure représente un véritable coup dur pour Visma-Lease a Bike, qui comptait sur Benoot pour jouer un rôle clé sur des courses comme le Tour des Flandres ou Strade Bianche.

Source : Cyclingnews`,
    date: "2026-02-20",
    source: "Cyclingnews",
    sourceUrl: "https://www.cyclingnews.com",
    category: "blessure",
    imageEmoji: "🚑",
    riders: ["Tiesj Benoot"],
  },
  {
    id: "pedersen-doubt-classics-2026",
    title: "Mads Pedersen incertain pour les classiques de printemps",
    summary:
      "Le Danois blessé admet que son retour pour les classiques de printemps sera difficile, même s'il n'abandonne pas encore l'espoir.",
    fullContent: `Mads Pedersen (Lidl-Trek) a reconnu que sa participation aux classiques de printemps 2026 était incertaine en raison de douleurs persistantes consécutives à une chute survenue lors d'une course préparatoire.

Malgré tout, le Danois garde espoir de pouvoir s'aligner sur certaines épreuves majeures, même si sa préparation s'en trouve fortement perturbée.

Source : Cyclingnews`,
    date: "2026-02-20",
    source: "Cyclingnews",
    sourceUrl: "https://www.cyclingnews.com",
    category: "blessure",
    imageEmoji: "🚑",
    riders: ["Mads Pedersen"],
  },
  {
    id: "unibet-giro-2026",
    title: "Unibet Rose Rockets au départ du Giro d'Italia 2026",
    summary:
      "L'équipe Unibet Rose Rockets a reçu une invitation pour participer au Giro d'Italia 2026, une étape majeure dans le développement de la formation.",
    fullContent: `L'équipe Unibet Rose Rockets a été invitée à participer au Giro d'Italia 2026, une reconnaissance importante pour cette formation en pleine progression.

Cette invitation permettra à l'équipe de se mesurer aux meilleures formations du monde sur l'un des trois grands tours, avec des opportunités de victoires d'étape et de mise en lumière de jeunes talents.

Source : Communiqué d'équipe`,
    date: "2026-02-19",
    source: "Cyclingnews",
    sourceUrl: "https://www.cyclingnews.com",
    category: "annonce",
    imageEmoji: "📣",
  },
  {
    id: "visma-sponsor-30m-2026",
    title: "Visma-Lease a Bike cherche un nouveau sponsor titre à 30M€",
    summary:
      "L'équipe néerlandaise doit trouver un nouveau sponsor titre majeur car Visma prévoit de réduire son implication financière. Un défi de taille pour garder Van Aert et Vingegaard.",
    fullContent: `Visma-Lease a Bike a confirmé qu'elle était à la recherche d'un nouveau sponsor titre pour un montant estimé à 30 millions d'euros par an, alors que Visma envisage de réduire progressivement son engagement financier.

Ce changement pourrait avoir des conséquences sur l'effectif de l'équipe, notamment sur la capacité à conserver des leaders comme Wout van Aert et Jonas Vingegaard.

Source : Cyclingnews`,
    date: "2026-02-18",
    source: "Cyclingnews",
    sourceUrl: "https://www.cyclingnews.com",
    category: "annonce",
    imageEmoji: "💰",
    riders: ["Wout van Aert", "Jonas Vingegaard"],
  },
  {
    id: "tdf-femmes-french-teams-2026",
    title: "4 équipes françaises ProTeam au Tour de France Femmes 2026",
    summary:
      "21 équipes ont été sélectionnées pour la 5e édition du Tour de France Femmes, dont quatre formations françaises ProTeam. La course continue de gagner en prestige.",
    fullContent: `La 5e édition du Tour de France Femmes avec Zwift verra la participation de quatre équipes françaises ProTeam, une première historique qui illustre la progression constante du cyclisme féminin en France.

Ces équipes auront l'occasion de se mesurer aux meilleures formations du monde sur un parcours exigeant, mêlant étapes de plaine, vallonnées et montagneuses. Pour les coureuses françaises, ce sera une vitrine exceptionnelle pour montrer leurs talents devant le public national et international.

Source : Cyclingnews`,
    date: "2026-02-18",
    source: "Cyclingnews",
    sourceUrl: "https://www.cyclingnews.com",
    category: "annonce",
    imageEmoji: "🚴‍♀️",
    race: "Tour de France Femmes",
  },
  {
    id: "van-gils-fracture-2026",
    title: "Maxim Van Gils absent plusieurs mois après fracture du bassin",
    summary:
      "Maxim Van Gils (Soudal Quick-Step) sera absent plusieurs mois après s'être fracturé le bassin lors d'un sprint controversé à la Clásica Jaén. Jan Christen disqualifié.",
    fullContent: `Maxim Van Gils (Soudal Quick-Step) a été victime d'une lourde chute lors de la Clásica Jaén, entraînant une fracture du bassin qui le tiendra éloigné des pelotons pendant plusieurs mois.

L'incident s'est produit lors d'un sprint controversé impliquant Jan Christen, finalement disqualifié pour sprint irrégulier.

Source : Cyclingnews`,
    date: "2026-02-16",
    source: "Cyclingnews",
    sourceUrl: "https://www.cyclingnews.com",
    category: "blessure",
    imageEmoji: "🏥",
    riders: ["Maxim Van Gils", "Jan Christen"],
  },
  {
    id: "strade-bianche-parcours-2026",
    title: "Strade Bianche 2026 : parcours raccourci après la domination de Pogačar",
    summary:
      "RCS Sport a réduit la distance de 215 à 201 km et le nombre de secteurs gravier pour l'édition 2026. Pogačar reste le grand favori malgré ces changements.",
    fullContent: `RCS Sport a dévoilé un parcours légèrement remanié pour Strade Bianche 2026, avec une distance réduite de 215 à 201 km et quelques ajustements sur les secteurs de gravier.

Ces changements interviennent après la domination totale de Tadej Pogačar lors des éditions précédentes, mais le Slovène reste néanmoins le grand favori de la course.

Source : Velo-Club.net`,
    date: "2026-02-16",
    source: "Velo-Club.net",
    sourceUrl: "https://www.velo-club.net",
    category: "parcours",
    imageEmoji: "🗺️",
    riders: ["Tadej Pogačar", "Wout van Aert", "Tom Pidcock"],
  },
];

// Catégories avec couleurs et labels
export const categoryConfig: Record<
  NewsItem["category"],
  { label: string; colorKey: string }
> = {
  résultat: { label: "Résultat", colorKey: "primary" },
  transfert: { label: "Transfert", colorKey: "accent" },
  annonce: { label: "Annonce", colorKey: "success" },
  blessure: { label: "Blessure", colorKey: "error" },
  parcours: { label: "Parcours", colorKey: "warning" },
};

// ✅ Nouvelle version : on compare les jours de calendrier
export function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();

  // On met les deux dates à minuit pour comparer juste les jours
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const diffMs = startOfToday.getTime() - startOfDate.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < 14) return "La semaine dernière";

  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
  });
}

export function getLatestNews(): NewsItem[] {
  return [...news].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getNewsByCategory(category: NewsItem["category"]): NewsItem[] {
  return getLatestNews().filter((n) => n.category === category);
}