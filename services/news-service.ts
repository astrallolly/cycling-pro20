import AsyncStorage from "@react-native-async-storage/async-storage";
import { news as localNews, type NewsItem, getLatestNews } from "@/data/news";
import { getApiBaseUrl } from "@/constants/oauth";

const CACHE_KEY = "cyclepro_news_cache";
const LAST_FETCH_KEY = "cyclepro_news_last_fetch";
const TTL_MS = 30 * 60 * 1000;

export interface NewsFeedState {
  items: NewsItem[];
  lastFetched: Date | null;
  isStale: boolean;
  hasNewItems: boolean;
  lastSeenCount: number;
}

const LAST_SEEN_KEY = "cyclepro_news_last_seen_count";

export async function loadNewsFeed(): Promise<NewsFeedState> {
  try {
    const [cachedRaw, lastFetchRaw, lastSeenRaw] = await Promise.all([
      AsyncStorage.getItem(CACHE_KEY),
      AsyncStorage.getItem(LAST_FETCH_KEY),
      AsyncStorage.getItem(LAST_SEEN_KEY),
    ]);

    const lastFetched = lastFetchRaw ? new Date(lastFetchRaw) : null;
    const lastSeenCount = lastSeenRaw ? parseInt(lastSeenRaw, 10) : 0;
    const now = Date.now();

    const isStale = !lastFetched || now - lastFetched.getTime() > TTL_MS;

    let items: NewsItem[];

    if (isStale || !cachedRaw) {
      items = await refreshNewsFromSource();
      await Promise.all([
        AsyncStorage.setItem(CACHE_KEY, JSON.stringify(items)),
        AsyncStorage.setItem(LAST_FETCH_KEY, new Date().toISOString()),
      ]);
    } else {
      items = JSON.parse(cachedRaw) as NewsItem[];
    }

    const hasNewItems = items.length > lastSeenCount && lastSeenCount > 0;

    return {
      items,
      lastFetched: isStale ? new Date() : lastFetched,
      isStale,
      hasNewItems,
      lastSeenCount,
    };
  } catch {
    const items = getLatestNews();
    return {
      items,
      lastFetched: null,
      isStale: true,
      hasNewItems: false,
      lastSeenCount: 0,
    };
  }
}

export async function markNewsAsSeen(count: number): Promise<void> {
  try {
    await AsyncStorage.setItem(LAST_SEEN_KEY, count.toString());
  } catch {
  }
}

export async function forceRefreshNews(): Promise<NewsItem[]> {
  const items = await refreshNewsFromSource();
  await Promise.all([
    AsyncStorage.setItem(CACHE_KEY, JSON.stringify(items)),
    AsyncStorage.setItem(LAST_FETCH_KEY, new Date().toISOString()),
  ]);
  return items;
}

async function refreshNewsFromSource(): Promise<NewsItem[]> {
  try {
    const baseUrl = getApiBaseUrl();
    const url = `${baseUrl}/api/news`;
    console.log("[News Service] Fetching from:", url);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    if (data.items && Array.isArray(data.items) && data.items.length > 0) {
      console.log(`[News Service] ${data.items.length} articles récupérés depuis l'API`);
      return data.items as NewsItem[];
    }

    return getLatestNews();
  } catch (error) {
    console.warn("[News Service] Erreur API, fallback sur les données locales:", error);
    return getLatestNews();
  }
}

export function getFreshnessLabel(lastFetched: Date | null): string {
  if (!lastFetched) return "Jamais actualisé";
  const diffMs = Date.now() - lastFetched.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Il y a ${diffH}h`;
  return `Il y a ${Math.floor(diffH / 24)}j`;
}
