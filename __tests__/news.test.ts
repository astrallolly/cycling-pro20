import { describe, it, expect } from "vitest";
import {
  news,
  getLatestNews,
  getNewsByCategory,
  formatRelativeDate,
  categoryConfig,
} from "../data/news";

describe("News data", () => {
  it("should have at least 10 news items", () => {
    expect(news.length).toBeGreaterThanOrEqual(10);
  });

  it("should have valid fields for each news item", () => {
    for (const item of news) {
      expect(item.id).toBeTruthy();
      expect(item.title).toBeTruthy();
      expect(item.summary).toBeTruthy();
      expect(item.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(item.source).toBeTruthy();
      expect(item.sourceUrl).toMatch(/^https?:\/\//);
      expect(["résultat", "transfert", "annonce", "blessure", "parcours"]).toContain(
        item.category
      );
    }
  });

  it("should have unique IDs", () => {
    const ids = news.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("getLatestNews should return news sorted by date descending", () => {
    const sorted = getLatestNews();
    for (let i = 1; i < sorted.length; i++) {
      expect(new Date(sorted[i - 1].date).getTime()).toBeGreaterThanOrEqual(
        new Date(sorted[i].date).getTime()
      );
    }
  });

  it("getNewsByCategory should filter correctly", () => {
    const results = getNewsByCategory("résultat");
    expect(results.length).toBeGreaterThan(0);
    for (const item of results) {
      expect(item.category).toBe("résultat");
    }
  });

  it("formatRelativeDate should return a string", () => {
    const result = formatRelativeDate("2026-02-22");
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("categoryConfig should have all categories", () => {
    const categories = ["résultat", "transfert", "annonce", "blessure", "parcours"];
    for (const cat of categories) {
      expect(categoryConfig[cat as keyof typeof categoryConfig]).toBeDefined();
      expect(categoryConfig[cat as keyof typeof categoryConfig].label).toBeTruthy();
    }
  });

  it("all news sources should be from verified media", () => {
    const allowedSources = [
      "Cyclingnews",
      "L'Équipe",
      "France 3 Régions",
      "UCI.org",
      "ProCyclingStats",
      "CyclingWeekly",
      "RCS Sport",
    ];
    for (const item of news) {
      expect(allowedSources).toContain(item.source);
    }
  });
});
