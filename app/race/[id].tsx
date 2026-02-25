import { useLocalSearchParams, useRouter } from "expo-router";
import { Text, View, ScrollView, Pressable, StyleSheet, Linking, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/use-colors";
import { races, formatDateFR, type Rider } from "@/data/races";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCountdown } from "@/hooks/use-countdown";
import { enrichRaceData, getNewsForRace, type EnrichedRider } from "@/services/riders-enrichment";
import { useMemo } from "react";

function InfoRow({ icon, label, value, colors }: { icon: any; label: string; value: string; colors: any }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoRowLeft}>
        <IconSymbol name={icon} size={18} color={colors.primary} />
        <Text style={[styles.infoLabel, { color: colors.muted }]}>{label}</Text>
      </View>
      <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

function SectionHeader({ icon, title, colors }: { icon: any; title: string; colors: any }) {
  return (
    <View style={styles.sectionHeader}>
      <IconSymbol name={icon} size={20} color={colors.primary} />
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
    </View>
  );
}

function RiderCard({ rider, colors, enriched }: { rider: Rider | EnrichedRider; colors: any; enriched?: boolean }) {
  const isEnriched = enriched && (rider as EnrichedRider).mentionedInNews;
  const isConfirmed = enriched && (rider as EnrichedRider).confirmed;
  return (
    <View style={[styles.riderCard, { backgroundColor: colors.surface, borderColor: isConfirmed ? colors.success + '40' : colors.border, borderWidth: isConfirmed ? 1.5 : 1 }]}>
      <View style={styles.riderInfo}>
        <View style={styles.riderNameRow}>
          <Text style={[styles.riderName, { color: colors.foreground }]}>{rider.name}</Text>
          {isEnriched && (
            <View style={[styles.newsBadge, { backgroundColor: colors.warning + '20' }]}>
              <Text style={[styles.newsBadgeText, { color: colors.warning }]}>Actu</Text>
            </View>
          )}
          {isConfirmed && (
            <View style={[styles.confirmedBadge, { backgroundColor: colors.success + '20' }]}>
              <Text style={[styles.confirmedBadgeText, { color: colors.success }]}>✓</Text>
            </View>
          )}
        </View>
        <Text style={[styles.riderTeam, { color: colors.muted }]}>{rider.team}</Text>
      </View>
      <View style={[styles.nationalityBadge, { backgroundColor: colors.primary + '12' }]}>
        <Text style={[styles.nationalityText, { color: colors.primary }]}>{rider.nationality}</Text>
      </View>
    </View>
  );
}

export default function RaceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const race = races.find((r) => r.id === id);

  // Countdown dynamique mis à jour chaque minute
  const countdown = useCountdown(
  race?.startDate ?? "2099-01-01",
  race?.endDate,
  race?.startTime
);

  // Enrichissement des coureurs depuis les actualités
  const enrichment = useMemo(() => {
    if (!race) return null;
    return enrichRaceData(race.id);
  }, [race?.id]);

  // Actualités liées à cette course
  const relatedNews = useMemo(() => {
    if (!race) return [];
    return getNewsForRace(race.name);
  }, [race?.name]);

  if (!race) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <Text style={[styles.errorText, { color: colors.foreground }]}>Course non trouvée</Text>
      </View>
    );
  }

  const hasOfficialStartList = race.startListStatus === "official";
  const hasProvisionalStartList = race.startListStatus === "provisional";
  const displayRiders = enrichment?.enrichedRiders ?? race.keyRiders;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.headerBar, { paddingTop: insets.top + 8, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: colors.surface },
            pressed && { opacity: 0.7 },
          ]}
        >
          <IconSymbol name="arrow.left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerBarTitle, { color: colors.foreground }]} numberOfLines={1}>
          {race.shortName}
        </Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={[styles.heroSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {race.logo ? (
            <Image source={race.logo} style={styles.heroLogo} />
          ) : (
            <Text style={styles.heroFlag}>{race.flagEmoji}</Text>
          )}
          <Text style={[styles.heroTitle, { color: colors.foreground }]}>{race.name}</Text>
          {race.edition && (
            <Text style={[styles.heroEdition, { color: colors.muted }]}>{race.edition}</Text>
          )}
          <View style={styles.heroBadges}>
            <View style={[styles.badge, { backgroundColor: countdown.isLive ? colors.success : countdown.isFinished ? colors.muted : colors.accent }]}>
              <Text style={styles.badgeText}>{countdown.label}</Text>
            </View>
            <View style={[styles.classBadge, { backgroundColor: colors.primary + "18" }]}>
              <Text style={[styles.classBadgeText, { color: colors.primary }]}>{race.classe}</Text>
            </View>
          </View>
        </View>

        {/* Informations */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SectionHeader icon="info.circle.fill" title="Informations" colors={colors} />
          <View style={styles.infoList}>
            <InfoRow icon="clock.fill" label="Date" value={formatDateFR(race.startDate, race.endDate)} colors={colors} />
            <InfoRow icon="mappin.circle.fill" label="Lieu" value={race.location} colors={colors} />
            <InfoRow icon="flag.fill" label="Pays" value={race.country} colors={colors} />
            <InfoRow icon="star.fill" label="Type" value={race.type} colors={colors} />
            {race.distance && (
              <InfoRow icon="mappin.circle.fill" label="Distance" value={race.distance} colors={colors} />
            )}
          </View>
        </View>

        {/* Diffusion TV */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SectionHeader icon="tv.fill" title="Diffusion française" colors={colors} />
          {race.tvChannels.length > 0 ? (
            <View style={styles.tvList}>
              {race.tvChannels.map((channel, index) => (
                <View key={index} style={[styles.tvItem, { backgroundColor: colors.primary + "10" }]}>
                  <IconSymbol name="tv.fill" size={16} color={colors.primary} />
                  <Text style={[styles.tvItemText, { color: colors.foreground }]}>{channel}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.noDataText, { color: colors.muted }]}>
              Aucune diffusion française confirmée
            </Text>
          )}
        </View>

        {/* Liste de départ */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SectionHeader icon="person.fill" title="Liste de départ" colors={colors} />
          {hasOfficialStartList ? (
            <View style={[styles.statusBadge, { backgroundColor: colors.success + "18" }]}>
              <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.statusText, { color: colors.success }]}>
                Liste de départ officielle confirmée
              </Text>
            </View>
          ) : hasProvisionalStartList ? (
            <View style={[styles.statusBadge, { backgroundColor: colors.warning + "18" }]}>
              <View style={[styles.statusDot, { backgroundColor: colors.warning }]} />
              <Text style={[styles.statusText, { color: colors.warning }]}>
                Liste de départ provisoire — en attente de confirmation officielle
              </Text>
            </View>
          ) : (
            <View style={[styles.statusBadge, { backgroundColor: colors.muted + "18" }]}>
              <View style={[styles.statusDot, { backgroundColor: colors.muted }]} />
              <Text style={[styles.statusText, { color: colors.muted }]}>
                Liste de départ non encore officiellement publiée
              </Text>
            </View>
          )}
          {race.startListSource && (
            <Text style={[styles.sourceText, { color: colors.muted }]}>
              Source : {race.startListSource}
            </Text>
          )}
        </View>

        {/* Principaux coureurs / Favoris */}
        {displayRiders.length > 0 && (
          <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <SectionHeader icon="star.fill" title="Principaux coureurs" colors={colors} />
            {enrichment && enrichment.enrichedRiders.length > race.keyRiders.length && (
              <View style={[styles.enrichedBanner, { backgroundColor: colors.success + '12', borderColor: colors.success + '30' }]}>
                <IconSymbol name="newspaper.fill" size={14} color={colors.success} />
                <Text style={[styles.enrichedBannerText, { color: colors.success }]}>
                  {enrichment.enrichedRiders.length - race.keyRiders.length} coureur(s) ajouté(s) via actualités
                </Text>
              </View>
            )}
            <View style={styles.ridersList}>
              {displayRiders.map((rider, index) => (
                <RiderCard key={index} rider={rider} colors={colors} enriched={true} />
              ))}
            </View>
          </View>
        )}

        {/* Actualités liées */}
{relatedNews.length > 0 && (
  <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
    <SectionHeader icon="newspaper.fill" title="Actualités liées" colors={colors} />
    {relatedNews.map((item) => (
      <Pressable
        key={item.id}
        style={[styles.newsItem, { borderBottomColor: colors.border }]}
        onPress={() => {
          if (item.sourceUrl) {
            Linking.openURL(item.sourceUrl);
          }
        }}
      >
        <Text style={styles.newsItemEmoji}>{item.imageEmoji}</Text>
        <View style={styles.newsItemContent}>
          <Text
            style={[styles.newsItemTitle, { color: colors.foreground }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <Text style={[styles.newsItemSource, { color: colors.muted }]}>
            {item.source}
          </Text>
        </View>
      </Pressable>
    ))}
  </View>
)}

        {/* Sources */}
        <View style={[styles.sourcesSection]}>
          <Text style={[styles.sourcesTitle, { color: colors.muted }]}>Sources</Text>
          <Text style={[styles.sourcesText, { color: colors.muted }]}>
            Données issues de UCI.org, ProCyclingStats et sites officiels des courses.
            Aucune donnée non vérifiée n'est affichée.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBarTitle: {
    fontSize: 17,
    fontWeight: "700",
    flex: 1,
    textAlign: "center",
    marginHorizontal: 8,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  heroSection: {
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
  },
  heroLogo: {
    width: 80,
    height: 80,
    marginBottom: 12,
    resizeMode: "contain",
  },
  heroFlag: {
    fontSize: 48,
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    lineHeight: 28,
  },
  heroEdition: {
    fontSize: 14,
    marginTop: 4,
  },
  heroBadges: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  classBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  classBadgeText: {
    fontSize: 13,
    fontWeight: "700",
  },
  section: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  infoList: {
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "right",
    flex: 1,
    marginLeft: 16,
  },
  tvList: {
    gap: 8,
  },
  tvItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  tvItemText: {
    fontSize: 15,
    fontWeight: "600",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  sourceText: {
    fontSize: 12,
    marginTop: 8,
    fontStyle: "italic",
  },
  noDataText: {
    fontSize: 14,
    fontStyle: "italic",
  },
  ridersList: {
    gap: 8,
  },
  riderCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  riderInfo: {
    flex: 1,
  },
  riderName: {
    fontSize: 15,
    fontWeight: "700",
  },
  riderTeam: {
    fontSize: 13,
    marginTop: 2,
  },
  nationalityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  nationalityText: {
    fontSize: 12,
    fontWeight: "600",
  },
  sourcesSection: {
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  sourcesTitle: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  sourcesText: {
    fontSize: 11,
    lineHeight: 16,
  },
  errorText: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 100,
  },
  riderNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  newsBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  newsBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  confirmedBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  confirmedBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  enrichedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 10,
  },
  enrichedBannerText: {
    fontSize: 12,
    fontWeight: "600",
  },
  newsItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
  },
  newsItemEmoji: {
    fontSize: 22,
    marginTop: 2,
  },
  newsItemContent: {
    flex: 1,
  },
  newsItemTitle: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  newsItemSource: {
    fontSize: 11,
    marginTop: 2,
    fontStyle: "italic",
  },
});
