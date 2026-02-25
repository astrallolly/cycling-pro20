import { useCallback, useState, useEffect, useRef } from "react";
import { Text, View, FlatList, Pressable, StyleSheet, Platform, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import {
  formatRelativeDate,
  categoryConfig,
  type NewsItem,
} from "@/data/news";
import { getUpcomingRaces, type Race } from "@/data/races";
import { useRouter } from "expo-router";
import { loadNewsFeed, forceRefreshNews, markNewsAsSeen, getFreshnessLabel, type NewsFeedState } from "@/services/news-service";
import { useCountdown } from "@/hooks/use-countdown";
import { useAppFocus } from "@/hooks/use-app-focus";

function NextRaceBanner({ race, colors }: { race: Race; colors: any }) {
  const router = useRouter();
  const countdown = useCountdown(race.startDate, race.endDate, race.startTime);

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/race/[id]", params: { id: race.id } } as any)
      }
      style={({ pressed }) => [
        styles.nextRaceBanner,
        {
          backgroundColor: colors.primary,
          ...(Platform.OS === "web"
            ? { boxShadow: "0 4px 16px rgba(26,115,232,0.3)" }
            : {}),
        },
        pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
      ]}
    >
      <View style={styles.nextRaceLeft}>
        <Text style={styles.nextRaceLabel}>PROCHAINE COURSE</Text>
        <Text style={styles.nextRaceName} numberOfLines={1}>
          {race.flagEmoji} {race.name}
        </Text>
        <Text style={styles.nextRaceInfo}>
          {race.country} · {race.classe}
        </Text>
      </View>
      <View style={styles.nextRaceCountdown}>
        <Text style={styles.countdownNumber}>
          {countdown.label}
        </Text>
      </View>
    </Pressable>
  );
}

function CategoryChip({
  label,
  active,
  onPress,
  colors,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  colors: any;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.surface,
          borderColor: active ? colors.primary : colors.border,
        },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: active ? "#FFFFFF" : colors.muted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function NewsCard({ item, colors }: { item: NewsItem; colors: any }) {
  const router = useRouter();
  const config = categoryConfig[item.category];
  const categoryColor =
    item.category === "résultat"
      ? colors.primary
      : item.category === "transfert"
      ? colors.accent
      : item.category === "annonce"
      ? colors.success
      : item.category === "blessure"
      ? colors.error
      : colors.warning;

  const handlePress = () => {
    if (Platform.OS !== "web") {
      const Haptics = require("expo-haptics");
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push({ pathname: "/news/[id]", params: { id: item.id } } as any);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.newsCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          ...(Platform.OS === "web"
            ? { boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }
            : {}),
        },
        pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] },
      ]}
    >
      <View style={styles.newsCardHeader}>
        <View style={styles.newsCardMeta}>
          <View
            style={[styles.categoryBadge, { backgroundColor: categoryColor + "18" }]}
          >
            <Text style={[styles.categoryText, { color: categoryColor }]}>
              {config.label}
            </Text>
          </View>
          <Text style={[styles.newsDate, { color: colors.muted }]}>
            {formatRelativeDate(item.date)}
          </Text>
        </View>
        <Text style={styles.newsEmoji}>{item.imageEmoji}</Text>
      </View>

      <Text style={[styles.newsTitle, { color: colors.foreground }]}>
        {item.title}
      </Text>
      <Text style={[styles.newsSummary, { color: colors.muted }]} numberOfLines={3}>
        {item.summary}
      </Text>

      {item.riders && item.riders.length > 0 && (
        <View style={styles.ridersRow}>
          <IconSymbol name={"person.fill" as any} size={12} color={colors.muted} />
          <Text style={[styles.ridersText, { color: colors.muted }]} numberOfLines={1}>
            {item.riders.join(", ")}
          </Text>
        </View>
      )}

      <View style={[styles.sourceRow, { borderTopColor: colors.border }]}>
        <Text style={[styles.sourceLabel, { color: colors.muted }]}>
          Source : {item.source}
        </Text>
        {item.race && (
          <View style={[styles.raceBadge, { backgroundColor: colors.primary + "12" }]}>
            <Text style={[styles.raceBadgeText, { color: colors.primary }]}>
              {item.race}
            </Text>
          </View>
        )}
      </View>
      </Pressable>
  );
}

type FilterCategory = "all" | NewsItem["category"];

export default function HomeScreen({ hideNextRaceBanner = false, title = "Accueil" }: { hideNextRaceBanner?: boolean, title?: string } = {}) {
  const colors = useColors();
  const [filter, setFilter] = useState<FilterCategory>("all");
  const [allNews, setAllNews] = useState<NewsItem[]>([]);
  const [nextRace, setNextRace] = useState<Race | null>(null);
  const [feedState, setFeedState] = useState<NewsFeedState | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isFirstLoad = useRef(true);

  const loadNews = useCallback(async (force = false) => {
    try {
      if (force) {
        setIsRefreshing(true);
        const items = await forceRefreshNews();
        setAllNews(items);
        setFeedState((prev) => prev ? { ...prev, items, lastFetched: new Date(), isStale: false, hasNewItems: false } : null);
        await markNewsAsSeen(items.length);
      } else {
        const state = await loadNewsFeed();
        setAllNews(state.items);
        setFeedState(state);
        if (isFirstLoad.current) {
          await markNewsAsSeen(state.items.length);
          isFirstLoad.current = false;
        }
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
    const upcoming = getUpcomingRaces();
    if (upcoming.length > 0) {
      setNextRace(upcoming[0]);
    }
  }, [loadNews]);

  // Rafraîchir au retour en premier plan
  useAppFocus(() => {
    loadNews();
  });

  const filteredNews =
    filter === "all" ? allNews : allNews.filter((n) => n.category === filter);

  const filters: { key: FilterCategory; label: string }[] = [
    { key: "all", label: "Tout" },
    { key: "résultat", label: "Résultats" },
    { key: "annonce", label: "Annonces" },
    { key: "blessure", label: "Blessures" },
    { key: "transfert", label: "Transferts" },
    { key: "parcours", label: "Parcours" },
  ];

  const renderItem = useCallback(
    ({ item }: { item: NewsItem }) => <NewsCard item={item} colors={colors} />,
    [colors]
  );

  const keyExtractor = useCallback((item: NewsItem) => item.id, []);

  const ListHeader = useCallback(
    () => (
      <View>
        {!hideNextRaceBanner && nextRace && (
  <NextRaceBanner race={nextRace} colors={colors} />
)}
        <View style={styles.filterRow}>
          <FlatList
            data={filters}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.key}
            contentContainerStyle={styles.filterContent}
            renderItem={({ item: f }) => (
              <CategoryChip
                label={f.label}
                active={filter === f.key}
                onPress={() => setFilter(f.key)}
                colors={colors}
              />
            )}
          />
        </View>
      </View>
    ),
    [nextRace, colors, filter]
  );

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>
              {title}
            </Text>
            {feedState?.lastFetched && (
              <Text style={[styles.freshnessLabel, { color: colors.muted }]}>
                Mis à jour {getFreshnessLabel(feedState.lastFetched)}
              </Text>
            )}
          </View>
          <Pressable
            onPress={() => loadNews(true)}
            style={({ pressed }) => [styles.refreshButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.6 }]}
          >
            {isRefreshing
              ? <ActivityIndicator size="small" color={colors.primary} />
              : <IconSymbol name={"refresh" as any} size={18} color={colors.primary} />
            }
          </Pressable>
        </View>
        {feedState?.hasNewItems && (
          <Pressable
            onPress={() => loadNews(true)}
            style={[styles.newsBanner, { backgroundColor: colors.success + '15', borderColor: colors.success + '40' }]}
          >
            <IconSymbol name={"newspaper.fill" as any} size={14} color={colors.success} />
            <Text style={[styles.newsBannerText, { color: colors.success }]}>
              Nouvelles actualités disponibles — Appuyer pour actualiser
            </Text>
          </Pressable>
        )}
      </View>
      <FlatList
        data={filteredNews}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        onRefresh={() => loadNews(true)}
        refreshing={isRefreshing}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Aucune actualité dans cette catégorie
            </Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  nextRaceBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    marginBottom: 4,
  },
  nextRaceLeft: {
    flex: 1,
    marginRight: 12,
  },
  nextRaceLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  nextRaceName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 24,
  },
  nextRaceInfo: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    marginTop: 2,
  },
  nextRaceCountdown: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  countdownNumber: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  filterRow: {
    marginTop: 16,
    marginBottom: 12,
  },
  filterContent: {
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  newsCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  newsCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  newsCardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "700",
  },
  newsDate: {
    fontSize: 12,
  },
  newsEmoji: {
    fontSize: 28,
    marginLeft: 8,
  },
  newsTitle: {
    fontSize: 17,
    fontWeight: "700",
    lineHeight: 22,
    marginBottom: 6,
  },
  newsSummary: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  ridersRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  ridersText: {
    fontSize: 12,
    flex: 1,
  },
  sourceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 0.5,
    paddingTop: 10,
  },
  sourceLabel: {
    fontSize: 11,
    fontStyle: "italic",
  },
  raceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  raceBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 15,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  freshnessLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    marginTop: 4,
  },
  newsBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 8,
    marginBottom: 4,
  },
  newsBannerText: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
});
