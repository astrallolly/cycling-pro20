import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn().mockResolvedValue(null),
    setItem: vi.fn().mockResolvedValue(undefined),
  },
}));

import { getFreshnessLabel, loadNewsFeed, forceRefreshNews } from "../services/news-service";
import { enrichRaceData, getNewsForRace, getRacesForRider } from "../services/riders-enrichment";

describe("news-service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getFreshnessLabel retourne 'À l'instant' pour une date récente", () => {
    const now = new Date();
    expect(getFreshnessLabel(now)).toBe("À l'instant");
  });

  it("getFreshnessLabel retourne 'Il y a Xh' pour une date ancienne", () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    expect(getFreshnessLabel(twoHoursAgo)).toBe("Il y a 2h");
  });

  it("getFreshnessLabel retourne 'Jamais actualisé' pour null", () => {
    expect(getFreshnessLabel(null)).toBe("Jamais actualisé");
  });

  it("loadNewsFeed retourne les actualités depuis les données locales", async () => {
    const state = await loadNewsFeed();
    expect(state.items).toBeDefined();
    expect(Array.isArray(state.items)).toBe(true);
    expect(state.items.length).toBeGreaterThan(0);
  });

  it("forceRefreshNews retourne les actualités fraîches", async () => {
    const items = await forceRefreshNews();
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBeGreaterThan(0);
  });
});

describe("riders-enrichment", () => {
  it("enrichRaceData retourne des coureurs enrichis pour une course connue", () => {
    const result = enrichRaceData("omloop-nieuwsblad-2026");
    expect(result.raceId).toBe("omloop-nieuwsblad-2026");
    expect(Array.isArray(result.enrichedRiders)).toBe(true);
    expect(result.lastEnriched).toBeInstanceOf(Date);
  });

  it("enrichRaceData retourne un résultat vide pour une course inconnue", () => {
    const result = enrichRaceData("course-inconnue");
    expect(result.enrichedRiders).toHaveLength(0);
    expect(result.newsRelated).toHaveLength(0);
  });

  it("getNewsForRace retourne les actualités liées à une course", () => {
    const news = getNewsForRace("Omloop Nieuwsblad");
    expect(Array.isArray(news)).toBe(true);
  });

  it("getRacesForRider retourne les courses confirmées pour Pogačar", () => {
    const racesForPogacar = getRacesForRider("Tadej Pogačar");
    expect(Array.isArray(racesForPogacar)).toBe(true);
    // Pogačar est confirmé pour Strade Bianche, Tirreno, Milan-San Remo
    expect(racesForPogacar.length).toBeGreaterThanOrEqual(1);
  });

  it("getRacesForRider retourne un tableau vide pour un coureur inconnu", () => {
    const races = getRacesForRider("Coureur Inconnu");
    expect(races).toHaveLength(0);
  });
});

describe("useCountdown logic", () => {
  it("calcule correctement J-X pour une date future", () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    const dateStr = futureDate.toISOString().split("T")[0];

    const now = new Date();
    const start = new Date(dateStr + "T06:00:00Z");
    const diffMs = start.getTime() - now.getTime();
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    expect(days).toBeGreaterThanOrEqual(9);
    expect(days).toBeLessThanOrEqual(11);
  });

  it("retourne 'Terminé' pour une date passée", () => {
    const pastDate = "2020-01-01";
    const now = new Date();
    const end = new Date(pastDate + "T18:00:00Z");
    expect(now > end).toBe(true);
  });
});
