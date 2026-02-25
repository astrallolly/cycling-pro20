import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { races, getUpcomingRaces, getCountdown, formatDateFR } from "../data/races";

describe("races data", () => {
  it("should have at least 30 UCI WorldTour races", () => {
    expect(races.length).toBeGreaterThanOrEqual(30);
  });

  it("each race should have required fields", () => {
    for (const race of races) {
      expect(race.id).toBeTruthy();
      expect(race.name).toBeTruthy();
      expect(race.shortName).toBeTruthy();
      expect(race.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(race.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(race.country).toBeTruthy();
      expect(race.countryCode).toBeTruthy();
      expect(race.flagEmoji).toBeTruthy();
      expect(race.type).toBeTruthy();
      expect(race.classe).toBeTruthy();
      expect(race.location).toBeTruthy();
      expect(race.tvChannels).toBeDefined();
      expect(Array.isArray(race.tvChannels)).toBe(true);
      expect(race.startListStatus).toMatch(/^(official|provisional|not_published)$/);
      expect(Array.isArray(race.keyRiders)).toBe(true);
    }
  });

  it("races should be sorted by start date when using getUpcomingRaces", () => {
    const upcoming = getUpcomingRaces();
    for (let i = 1; i < upcoming.length; i++) {
      const prev = new Date(upcoming[i - 1].startDate).getTime();
      const curr = new Date(upcoming[i].startDate).getTime();
      expect(curr).toBeGreaterThanOrEqual(prev);
    }
  });

  it("Omloop Nieuwsblad should have provisional start list with key riders", () => {
    const omloop = races.find((r) => r.id === "omloop-nieuwsblad-2026");
    expect(omloop).toBeDefined();
    expect(omloop!.startListStatus).toBe("provisional");
    expect(omloop!.keyRiders.length).toBeGreaterThanOrEqual(5);
    // Verify key riders have required fields
    for (const rider of omloop!.keyRiders) {
      expect(rider.name).toBeTruthy();
      expect(rider.team).toBeTruthy();
      expect(rider.nationality).toBeTruthy();
    }
  });

  it("races with not_published status may have expected favorites from verified sources", () => {
    const notPublished = races.filter((r) => r.startListStatus === "not_published");
    for (const race of notPublished) {
      // Races with keyRiders but not_published status should have a startListSource
      if (race.keyRiders.length > 0) {
        expect(race.startListSource).toBeTruthy();
      }
    }
  });
});

describe("getCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should return J-X for future races", () => {
    vi.setSystemTime(new Date("2026-02-22T12:00:00Z"));
    const result = getCountdown("2026-02-28", "2026-02-28");
    expect(result.label).toBe("J-6");
    expect(result.isOngoing).toBe(false);
    expect(result.isPast).toBe(false);
  });

  it("should return 'En cours' for ongoing races", () => {
    vi.setSystemTime(new Date("2026-03-10T12:00:00Z"));
    const result = getCountdown("2026-03-08", "2026-03-15");
    expect(result.label).toBe("En cours");
    expect(result.isOngoing).toBe(true);
    expect(result.isPast).toBe(false);
  });

  it("should return 'Terminée' for past races", () => {
    vi.setSystemTime(new Date("2026-04-01T12:00:00Z"));
    const result = getCountdown("2026-02-28", "2026-02-28");
    expect(result.label).toBe("Terminée");
    expect(result.isOngoing).toBe(false);
    expect(result.isPast).toBe(true);
  });

  it("should return 'Demain' when race is tomorrow", () => {
    vi.setSystemTime(new Date("2026-02-27T12:00:00Z"));
    const result = getCountdown("2026-02-28", "2026-02-28");
    expect(result.label).toBe("Demain");
    expect(result.isOngoing).toBe(false);
    expect(result.isPast).toBe(false);
  });
});

describe("formatDateFR", () => {
  it("should format single day race", () => {
    const result = formatDateFR("2026-02-28", "2026-02-28");
    expect(result).toContain("28");
    expect(result).toContain("2026");
  });

  it("should format multi-day race with range", () => {
    const result = formatDateFR("2026-03-08", "2026-03-15");
    expect(result).toContain("8");
    expect(result).toContain("15");
    expect(result).toContain("-");
  });
});
