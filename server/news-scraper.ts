import RSSParser from "rss-parser";
import type { NewsItem } from "../data/news";

const parser = new RSSParser({
  timeout: 20000,
  headers: {
    "User-Agent": "CyclingPro/1.0 (RSS Reader)",
    Accept: "application/rss+xml, application/xml, text/xml",
  },
});

interface RSSSource {
  name: string;
  url: string;
}

/* =========================
   SOURCES FR OFFICIELLES
========================= */

const RSS_SOURCES: RSSSource[] = [
  { name: "CyclismActu", url: "https://www.cyclismactu.net/rss.xml" },
  { name: "DirectVelo", url: "https://www.directvelo.com/rss" },
  { name: "Velo101", url: "https://www.velo101.com/feed/" },
  { name: "TotalVelo", url: "https://www.total-velo.com/rss" },
  { name: "Eurosport", url: "https://www.eurosport.fr/cyclisme/rss.xml" },
  { name: "L'Équipe", url: "https://www.lequipe.fr/rss/actu_rss_Cyclisme.xml" },
];

/* =========================
   NETTOYAGE & FORMATAGE
========================= */

function stripHtml(html: string): string {
  const withoutTags = html.replace(/<[^>]*>/g, "");

  const decoded = withoutTags
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&rsquo;/g, "’")
    .replace(/&lsquo;/g, "‘")
    .replace(/&ldquo;/g, "“")
    .replace(/&rdquo;/g, "”")
    .replace(/&#8230;/g, "…")
    .replace(/&#39;/g, "'");

  return decoded.replace(/\s+/g, " ").trim();
}

/** Coupe proprement sans casser les mots */
function smartTruncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const truncated = text.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");
  if (lastSpace > maxLength * 0.5) {
    return truncated.slice(0, lastSpace).trim() + "…";
  }
  return truncated.trim() + "…";
}

/** Découpe un texte en phrases simples */
function splitIntoSentences(text: string): string[] {
  const matches = text.match(/[^\.!?…]+[\.!?…]*/g);
  if (!matches) return [];
  return matches.map((s) => s.trim()).filter((s) => s.length > 0);
}

/** Détecte une phrase “sale” (gros bloc de MAJUSCULES, startlist, etc.) */
function isNoisySentence(sentence: string): boolean {
  const letters = sentence.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "");
  if (letters.length === 0) return true;

  const uppers = (sentence.match(/[A-ZÉÈÀÂÎÔÛÄËÏÖÜÇ]/g) || []).length;
  const ratio = uppers / letters.length;

  // Beaucoup trop de majuscules → probablement liste de noms
  if (ratio > 0.55) return true;

  // Phrase énorme + beaucoup de majuscules → suspect
  if (sentence.length > 400 && ratio > 0.3) return true;

  return false;
}

/** Construit un texte “propre” à partir du contenu brut */
function buildCleanText(rawHtml: string): string {
  const stripped = stripHtml(rawHtml);
  const sentences = splitIntoSentences(stripped);

  const usable: string[] = [];

  for (const s of sentences) {
    if (isNoisySentence(s)) break;
    usable.push(s);
    if (usable.length >= 5) break; // max 5 phrases propres
  }

  if (usable.length === 0) return stripped;
  return usable.join(" ");
}

/** Construit un résumé à partir du texte propre */
function buildSummary(cleanText: string): string {
  const sentences = splitIntoSentences(cleanText);
  if (sentences.length === 0) return cleanText;

  const joined =
    sentences.length === 1
      ? sentences[0]
      : sentences.slice(0, 2).join(" ");

  return joined.length > 400 ? smartTruncate(joined, 400) : joined;
}

/* =========================
   PRIORITÉ GROS NOMS
========================= */

const BIG_EVENTS = [
  "Tour de France",
  "Paris-Nice",
  "Critérium du Dauphiné",
  "Giro",
  "Vuelta",
  "Liège-Bastogne-Liège",
  "Paris-Roubaix",
  "Tour des Flandres",
  "Strade Bianche",
  "Omloop",
];

const BIG_RIDERS = [
  "Vingegaard",
  "Pogacar",
  "Pogačar",
  "Evenepoel",
  "Van Aert",
  "Van der Poel",
  "Roglic",
  "Pidcock",
  "Alaphilippe",
  "Gaudu",
];

const BIG_SOURCES = ["Eurosport", "L'Équipe", "CyclismActu"];

function computeImportance(title: string, source: string): number {
  const lowerTitle = title.toLowerCase();
  let score = 0;

  if (BIG_EVENTS.some((k) => lowerTitle.includes(k.toLowerCase()))) {
    score += 3;
  }
  if (BIG_RIDERS.some((k) => lowerTitle.includes(k.toLowerCase()))) {
    score += 2;
  }
  if (BIG_SOURCES.includes(source)) {
    score += 1;
  }

  return score;
}

/* =========================
   FETCH PAR SOURCE
========================= */

async function fetchFromSource(source: RSSSource): Promise<NewsItem[]> {
  try {
    const feed = await parser.parseURL(source.url);
    const items: NewsItem[] = [];

    for (const entry of feed.items.slice(0, 20)) {
      if (!entry.title) continue;

      const title = stripHtml(entry.title);

      const rawContent =
        (entry as any)["content:encoded"] ||
        entry.content ||
        entry.contentSnippet ||
        entry.summary ||
        "";

      const cleanText = rawContent ? buildCleanText(rawContent) : "";

      // Si le contenu est vraiment vide ou ridicule → on se contente du titre
      const wordCount = cleanText.split(/\s+/).filter(Boolean).length;

      let summary: string;
      let fullContent: string;

      if (!cleanText || cleanText.length < 40 || wordCount < 5) {
        summary = title;
        fullContent = title;
      } else {
        summary = buildSummary(cleanText);
        const baseFull =
          cleanText.length > summary.length ? cleanText : summary;
        fullContent =
          baseFull.length > 1500 ? smartTruncate(baseFull, 1500) : baseFull;
      }

      const pubDate = entry.pubDate || entry.isoDate;
      const dateStr = pubDate
        ? new Date(pubDate).toISOString().split("T")[0] // "YYYY-MM-DD"
        : new Date().toISOString().split("T")[0];

      const newsItem: NewsItem = {
        id: `${source.name}-${title}-${dateStr}`,
        title,
        summary,
        fullContent,
        date: dateStr,
        source: source.name,
        sourceUrl: entry.link || source.url,
        category: "annonce",
        imageEmoji: "📰",
        riders: [],
      };

      items.push(newsItem);
    }

    console.log(
      `[News Scraper] ${items.length} actus depuis ${source.name}`
    );

    return items;
  } catch (error) {
    console.warn(
      `[News Scraper] Erreur pour ${source.name}:`,
      error instanceof Error ? error.message : error
    );
    return [];
  }
}

/* =========================
   CLÉ DE SUJET
========================= */

function buildTopicKey(title: string): string {
  // Normalisation de base : minuscules, accents enlevés, caractères spéciaux supprimés
  const normalized = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // accents
    .replace(/[^a-z0-9]+/g, " ") // tout sauf lettres/chiffres => espace
    .replace(/\s+/g, " ")
    .trim();

  // Mots très fréquents / peu informatifs qu'on ignore
  const stopWords = new Set([
    "le",
    "la",
    "les",
    "au",
    "aux",
    "du",
    "de",
    "des",
    "un",
    "une",
    "et",
    "en",
    "sur",
    "pour",
    "avec",
    "a",
    "d",
    "l",
    // pour mieux fusionner les sujets proches
    "est",
    "sont",
    "sera",
    "seront",
  ]);

  const words = normalized
    .split(" ")
    .filter((w) => w && !stopWords.has(w));

  if (words.length === 0) {
    return normalized;
  }

  // On garde les 8 premiers mots significatifs comme "sujet"
  const key = words.slice(0, 8).join(" ");

  return key;
}

/* =========================
   CACHE + TRI INTELLIGENT
========================= */

let cachedNews: NewsItem[] = [];
let lastFetchTime = 0;
const CACHE_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export async function fetchAllNews(): Promise<NewsItem[]> {
  const now = Date.now();

  if (cachedNews.length > 0 && now - lastFetchTime < CACHE_DURATION_MS) {
    return cachedNews;
  }

  console.log("[News Scraper] Récupération des actualités…");

  const results = await Promise.all(
    RSS_SOURCES.map((s) => fetchFromSource(s))
  );

  // Fusion + dédoublonnage par sujet + date
  const byTopic = new Map<string, NewsItem>();

  for (const list of results) {
    for (const item of list) {
      const topicKeyBase = buildTopicKey(item.title);

      // si on n'arrive pas à construire de clé propre, on utilise l'id pour ne rien fusionner
      if (!topicKeyBase) {
        byTopic.set(item.id, item);
        continue;
      }

      // 🔒 clé = date + sujet => on fusionne seulement même jour + même sujet
      const topicKey = `${item.date}|${topicKeyBase}`;

      const existing = byTopic.get(topicKey);
      if (!existing) {
        byTopic.set(topicKey, item);
      } else {
        const existingScore = computeImportance(
          existing.title,
          existing.source
        );
        const newScore = computeImportance(item.title, item.source);

        if (newScore > existingScore) {
          byTopic.set(topicKey, item);
        } else if (newScore === existingScore) {
          const existingDate = new Date(existing.date).getTime();
          const newDate = new Date(item.date).getTime();
          if (newDate > existingDate) {
            byTopic.set(topicKey, item);
          }
        }
      }
    }
  }

  const merged = Array.from(byTopic.values());

  // Tri : plus récent d'abord, puis importance
  merged.sort((a, b) => {
    const dateDiff =
      new Date(b.date).getTime() - new Date(a.date).getTime();

    if (dateDiff !== 0) return dateDiff;

    const importanceDiff =
      computeImportance(b.title, b.source) -
      computeImportance(a.title, a.source);

    return importanceDiff;
  });

  cachedNews = merged;
  lastFetchTime = now;

  console.log(
    `[News Scraper] ${merged.length} actus totales (toutes sources confondues, dédoublonnées par sujet + date)`
  );

  return merged;
}

export function getNewsSourcesList(): { name: string }[] {
  return RSS_SOURCES.map((s) => ({ name: s.name }));
}