import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  StyleSheet,
  Linking,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { news as localNews, categoryConfig, formatRelativeDate, type NewsItem } from "@/data/news";

export default function NewsDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const [item, setItem] = useState<NewsItem | null | undefined>(undefined);

  useEffect(() => {
    async function findArticle() {
      const localItem = localNews.find((n) => n.id === id);
      if (localItem) {
        setItem(localItem);
        return;
      }

      try {
        const cachedRaw = await AsyncStorage.getItem("cyclepro_news_cache");
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as NewsItem[];
          const cachedItem = cached.find((n) => n.id === id);
          if (cachedItem) {
            setItem(cachedItem);
            return;
          }
        }
      } catch {}

      setItem(null);
    }
    findArticle();
  }, [id]);

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  const handleOpenSource = () => {
    if (item?.sourceUrl) {
      Linking.openURL(item.sourceUrl);
    }
  };

  if (item === undefined) {
    return (
      <ScreenContainer className="p-6">
        <View style={styles.notFound}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  if (!item) {
    return (
      <ScreenContainer className="p-6">
        <View style={styles.notFound}>
          <Text style={[styles.notFoundText, { color: colors.foreground }]}>
            Article introuvable
          </Text>
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [
              styles.backBtn,
              { backgroundColor: colors.primary },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={[styles.backBtnText, { color: "#fff" }]}>Retour</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const catConfig = categoryConfig[item.category];

  const categoryColors: Record<string, string> = {
    primary: colors.primary,
    accent: colors.accent,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
  };
  const catColor = categoryColors[catConfig.colorKey] ?? colors.primary;

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.6 }]}
        >
          <IconSymbol name="arrow.left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
          Actualité
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero emoji + category */}
        <View style={styles.heroSection}>
          <View style={[styles.emojiContainer, { backgroundColor: colors.surface }]}>
            <Text style={styles.heroEmoji}>{item.imageEmoji}</Text>
          </View>
          <View style={[styles.categoryBadge, { backgroundColor: catColor + "20" }]}>
            <Text style={[styles.categoryText, { color: catColor }]}>
              {catConfig.label.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.foreground }]}>{item.title}</Text>

        {/* Meta: date + source */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <IconSymbol name="clock.fill" size={13} color={colors.muted} />
            <Text style={[styles.metaText, { color: colors.muted }]}>
              {formatRelativeDate(item.date)}
            </Text>
          </View>
          <View style={styles.metaDot} />
          <Pressable
            onPress={handleOpenSource}
            style={({ pressed }) => [pressed && { opacity: 0.6 }]}
          >
            <Text style={[styles.sourceLink, { color: colors.primary }]}>
              {item.source}
            </Text>
          </Pressable>
        </View>

        {/* Race badge */}
        {item.race && (
          <View style={[styles.raceBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <IconSymbol name="trophy.fill" size={14} color={colors.primary} />
            <Text style={[styles.raceBadgeText, { color: colors.foreground }]}>
              {item.race}
            </Text>
          </View>
        )}

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Summary */}
        <View style={[styles.summaryBox, { backgroundColor: colors.surface, borderLeftColor: catColor }]}>
          <Text style={[styles.summaryLabel, { color: colors.muted }]}>RÉSUMÉ</Text>
          <Text style={[styles.summaryText, { color: colors.foreground }]}>{item.summary}</Text>
        </View>

        {/* Full content */}
        <Text style={[styles.fullContent, { color: colors.foreground }]}>
          {item.fullContent}
        </Text>

        {/* Riders mentioned */}
        {item.riders && item.riders.length > 0 && (
          <View style={[styles.ridersSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.ridersSectionTitle, { color: colors.muted }]}>
              COUREURS MENTIONNÉS
            </Text>
            <View style={styles.ridersList}>
              {item.riders.map((rider) => (
                <View
                  key={rider}
                  style={[styles.riderChip, { backgroundColor: colors.background, borderColor: colors.border }]}
                >
                  <IconSymbol name="person.fill" size={12} color={colors.primary} />
                  <Text style={[styles.riderChipText, { color: colors.foreground }]}>
                    {rider}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Source link button */}
        <Pressable
          onPress={handleOpenSource}
          style={({ pressed }) => [
            styles.sourceButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
        >
          <IconSymbol name="paperplane.fill" size={16} color="#fff" />
          <Text style={styles.sourceButtonText}>Lire l'article sur {item.source}</Text>
        </Pressable>

        {/* Disclaimer */}
        <View style={[styles.disclaimer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <IconSymbol name="info.circle.fill" size={13} color={colors.muted} />
          <Text style={[styles.disclaimerText, { color: colors.muted }]}>
            Données issues de sources officielles et médias spécialisés reconnus (UCI.org, Cyclingnews, L'Équipe, France 3). Aucune information provenant de blogs, forums ou réseaux sociaux non officiels.
          </Text>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: -0.2,
  },
  headerRight: {
    width: 36,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  heroSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  emojiContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  heroEmoji: {
    fontSize: 28,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 30,
    letterSpacing: -0.4,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 13,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "#9BA1A6",
  },
  sourceLink: {
    fontSize: 13,
    fontWeight: "600",
  },
  raceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  raceBadgeText: {
    fontSize: 13,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    marginBottom: 20,
  },
  summaryBox: {
    borderLeftWidth: 3,
    paddingLeft: 14,
    paddingRight: 14,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 6,
  },
  summaryText: {
    fontSize: 15,
    lineHeight: 22,
    fontStyle: "italic",
  },
  fullContent: {
    fontSize: 15,
    lineHeight: 24,
    letterSpacing: -0.1,
    marginBottom: 24,
  },
  ridersSection: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 24,
  },
  ridersSectionTitle: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
  },
  ridersList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  riderChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  riderChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  sourceButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  sourceButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  disclaimer: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
  },
  bottomSpacer: {
    height: 32,
  },
  notFound: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  notFoundText: {
    fontSize: 18,
    fontWeight: "600",
  },
  backBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backBtnText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
