import { news, type NewsItem } from "@/data/news";
import { races, type Race, type Rider } from "@/data/races";

/**
 * Enrichit les listes de coureurs des courses à partir des actualités.
 * Croise les coureurs mentionnés dans les actualités avec les courses concernées.
 * Source: données issues des communiqués officiels d'équipes et médias reconnus.
 */

// Mapping coureur → courses pour lesquelles ils ont été confirmés via sources officielles
// Sources: ProCyclingStats, communiqués d'équipes, sites officiels des courses
const RIDER_RACE_CONFIRMATIONS: Record<string, string[]> = {
  // Strade Bianche (7 mars 2026) - Sources: RCS Sport, communiqués équipes
  // Programme Pogačar 2026 (ProCyclingStats): Strade Bianche, Milano-Sanremo, Flandres, Roubaix, LBL, Romandie, Suisse, TdF
  "Tadej Pogačar": ["strade-bianche-2026", "milan-san-remo-2026", "tour-flandres-2026", "paris-roubaix-2026", "liege-bastogne-liege-2026", "tour-de-france-2026"],
  "Wout van Aert": ["strade-bianche-2026", "tirreno-adriatico-2026", "milan-san-remo-2026", "tour-flandres-2026", "paris-roubaix-2026"],
  "Remco Evenepoel": ["fleche-wallonne-2026", "liege-bastogne-liege-2026"],
  "Jonas Vingegaard": ["tour-de-france-2026"],
  "Mathieu van der Poel": ["milan-san-remo-2026", "tour-flandres-2026", "paris-roubaix-2026"],
  // Mads Pedersen: BLESSÉ le 4 février 2026 (fracture clavicule + poignet) - forfait toutes courses de printemps
  "Mads Pedersen": [],
  "Maxim Van Gils": [], // Blessé, forfait classiques
  "Juan Ayuso": ["paris-nice-2026"],
  "Isaac del Toro": ["strade-bianche-2026"],
};

export interface EnrichedRider extends Rider {
  mentionedInNews: boolean;
  newsIds: string[]; // IDs des articles qui mentionnent ce coureur
  confirmed: boolean; // Confirmé par source officielle
  flagEmoji?: string; // Drapeau du pays
}

export interface RaceEnrichmentResult {
  raceId: string;
  enrichedRiders: EnrichedRider[];
  newsRelated: NewsItem[]; // Actualités liées à cette course
  lastEnriched: Date;
}

/**
 * Enrichit les données d'une course avec les informations des actualités.
 */
export function enrichRaceData(raceId: string): RaceEnrichmentResult {
  const race = races.find((r) => r.id === raceId);
  if (!race) {
    return { raceId, enrichedRiders: [], newsRelated: [], lastEnriched: new Date() };
  }

  // Trouver les actualités liées à cette course
  const newsRelated = news.filter(
    (n) =>
      n.race === race.name ||
      (n.riders && n.riders.some((rider) => isRiderInRace(rider, raceId)))
  );

  // Enrichir les coureurs existants
  const enrichedRiders: EnrichedRider[] = (race.keyRiders ?? []).map((rider) => {
    const relatedNews = news.filter(
      (n) => n.riders && n.riders.includes(rider.name)
    );
    return {
      ...rider,
      mentionedInNews: relatedNews.length > 0,
      newsIds: relatedNews.map((n) => n.id),
      confirmed: RIDER_RACE_CONFIRMATIONS[rider.name]?.includes(raceId) ?? false,
    };
  });

  // Ajouter les coureurs mentionnés dans les actualités mais pas encore dans la liste
  for (const [riderName, confirmedRaces] of Object.entries(RIDER_RACE_CONFIRMATIONS)) {
    if (!confirmedRaces.includes(raceId)) continue;
    if (enrichedRiders.some((r) => r.name === riderName)) continue;

    // Ce coureur est confirmé pour cette course mais pas encore dans la liste
    const relatedNews = news.filter(
      (n) => n.riders && n.riders.includes(riderName)
    );

    // Trouver l'équipe du coureur depuis les actualités ou les données existantes
    const team = findRiderTeam(riderName);

    enrichedRiders.push({
      name: riderName,
      team,
      nationality: findRiderCountryName(riderName),
      flagEmoji: findRiderCountry(riderName),
      mentionedInNews: relatedNews.length > 0,
      newsIds: relatedNews.map((n) => n.id),
      confirmed: true,
    });
  }

  return {
    raceId,
    enrichedRiders,
    newsRelated,
    lastEnriched: new Date(),
  };
}

/**
 * Retourne toutes les actualités liées à une course donnée.
 */
export function getNewsForRace(raceName: string): NewsItem[] {
  return news.filter(
    (n) =>
      n.race === raceName ||
      n.title.toLowerCase().includes(raceName.toLowerCase())
  );
}

/**
 * Retourne toutes les courses pour lesquelles un coureur est mentionné.
 */
export function getRacesForRider(riderName: string): Race[] {
  const confirmedRaceIds = RIDER_RACE_CONFIRMATIONS[riderName] ?? [];
  return races.filter((r) => confirmedRaceIds.includes(r.id));
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function isRiderInRace(riderName: string, raceId: string): boolean {
  return RIDER_RACE_CONFIRMATIONS[riderName]?.includes(raceId) ?? false;
}

// Données d'équipes issues de sources officielles (communiqués d'équipes 2026)
const RIDER_TEAMS: Record<string, string> = {
  "Tadej Pogačar": "UAE Team Emirates-XRG",
  "Wout van Aert": "Visma | Lease a Bike",
  "Tom Pidcock": "Pinarello Q36.5",
  "Remco Evenepoel": "Red Bull-BORA-hansgrohe",
  "Jonas Vingegaard": "Visma | Lease a Bike",
  "Mathieu van der Poel": "Alpecin-Deceuninck",
  "Mads Pedersen": "Lidl-Trek",
  "Maxim Van Gils": "Soudal Quick-Step",
  "Juan Ayuso": "Lidl-Trek",
  "Isaac del Toro": "UAE Team Emirates-XRG",
  "Iván Romeo": "Red Bull-BORA-hansgrohe",
  "Paul Lapeira": "Decathlon CMA CGM",
  "Paul Seixas": "Groupama-FDJ United",
  "Jonathan Milan": "Lidl-Trek",
  "Luke Plapp": "Jayco AlUla",
  "Tiesj Benoot": "Visma | Lease a Bike",
  "Jan Christen": "UAE Team Emirates-XRG",
};

const RIDER_COUNTRIES: Record<string, string> = {
  "Tadej Pogačar": "🇸🇮",
  "Wout van Aert": "🇧🇪",
  "Tom Pidcock": "🇬🇧",
  "Remco Evenepoel": "🇧🇪",
  "Jonas Vingegaard": "🇩🇰",
  "Mathieu van der Poel": "🇳🇱",
  "Mads Pedersen": "🇩🇰",
  "Maxim Van Gils": "🇧🇪",
  "Juan Ayuso": "🇪🇸",
  "Isaac del Toro": "🇲🇽",
  "Iván Romeo": "🇪🇸",
  "Paul Lapeira": "🇫🇷",
  "Paul Seixas": "🇫🇷",
  "Jonathan Milan": "🇮🇹",
  "Luke Plapp": "🇦🇺",
  "Tiesj Benoot": "🇧🇪",
  "Jan Christen": "🇨🇭",
};

// Favoris principaux par course
const TOP_FAVORITES: Record<string, string[]> = {
  "strade-bianche-2026": ["Tadej Pogačar", "Wout van Aert", "Tom Pidcock"],
  "milan-san-remo-2026": ["Tadej Pogačar", "Wout van Aert", "Mathieu van der Poel"],
  "tour-flandres-2026": ["Mathieu van der Poel", "Wout van Aert", "Tadej Pogačar"],
  "paris-roubaix-2026": ["Mathieu van der Poel", "Wout van Aert", "Tadej Pogačar"],
  "paris-nice-2026": ["Jonas Vingegaard", "Remco Evenepoel", "Tom Pidcock"],
  "tour-de-france-2026": ["Tadej Pogačar", "Jonas Vingegaard"],
};

function findRiderTeam(name: string): string {
  return RIDER_TEAMS[name] ?? "Équipe inconnue";
}

const RIDER_NATIONALITIES: Record<string, string> = {
  "Tadej Pogačar": "Slovénie",
  "Wout van Aert": "Belgique",
  "Tom Pidcock": "Grande-Bretagne",
  "Remco Evenepoel": "Belgique",
  "Jonas Vingegaard": "Danemark",
  "Mathieu van der Poel": "Pays-Bas",
  "Mads Pedersen": "Danemark",
  "Maxim Van Gils": "Belgique",
  "Juan Ayuso": "Espagne",
  "Isaac del Toro": "Mexique",
  "Iván Romeo": "Espagne",
  "Paul Lapeira": "France",
  "Paul Seixas": "France",
  "Jonathan Milan": "Italie",
  "Luke Plapp": "Australie",
  "Tiesj Benoot": "Belgique",
  "Jan Christen": "Suisse",
};

function findRiderCountry(name: string): string {
  return RIDER_COUNTRIES[name] ?? "🌍";
}

function findRiderCountryName(name: string): string {
  return RIDER_NATIONALITIES[name] ?? "Inconnu";
}

function isTopFavorite(name: string, raceId: string): boolean {
  return TOP_FAVORITES[raceId]?.includes(name) ?? false;
}
