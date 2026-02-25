import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Text,
  View,
  FlatList,
  Pressable,
  StyleSheet,
  Platform,
  SectionList,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { races, getCountdown, formatDateFR, type Race } from "@/data/races";

type FilterType = "all" | "Classique" | "Course par étapes" | "Contre-la-montre";

const MONTH_NAMES_FR = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

interface RaceSection {
  title: string;
  monthIndex: number;
  data: Race[];
}

function FilterChip({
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
        style={[styles.chipText, { color: active ? "#FFFFFF" : colors.muted }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function CountdownBadge({
  startDate,
  endDate,
  colors,
}: {
  startDate: string;
  endDate: string;
  colors: any;
}) {
  const [countdown, setCountdown] = useState(getCountdown(startDate, endDate));

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getCountdown(startDate, endDate));
    }, 60000);
    return () => clearInterval(interval);
  }, [startDate, endDate]);

  const bgColor = countdown.isOngoing
    ? colors.success
    : countdown.isPast
    ? colors.muted
    : colors.accent;

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={styles.badgeText}>{countdown.label}</Text>
    </View>
  );
}

function TVBadge({ channels, colors }: { channels: string[]; colors: any }) {
  if (!channels || channels.length === 0) return null;
  return (
    <View style={[styles.tvBadge, { backgroundColor: colors.primary + "18" }]}>
      <IconSymbol name="tv.fill" size={11} color={colors.primary} />
      <Text style={[styles.tvBadgeText, { color: colors.primary }]}>
        {channels[0]}
      </Text>
    </View>
  );
}

function RaceRow({
  race,
  colors,
  onPress,
}: {
  race: Race;
  colors: any;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.raceRow,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          ...(Platform.OS === "web"
            ? { boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }
            : {}),
        },
        pressed && { opacity: 0.7, transform: [{ scale: 0.98 }] },
      ]}
    >
      <View style={styles.raceRowLeft}>
  {race.logo ? (
    <Image source={race.logo} style={styles.raceLogo} />
  ) : (
    <Text style={styles.raceFlag}>{race.flagEmoji}</Text>
  )}
  <View style={styles.raceRowInfo}>
          <Text
            style={[styles.raceName, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {race.name}
          </Text>
          <View style={styles.raceMetaRow}>
            <Text style={[styles.raceMeta, { color: colors.muted }]}>
              {formatDateFR(race.startDate, race.endDate)}
            </Text>
          </View>
          <View style={styles.raceBadgesRow}>
            <View
              style={[
                styles.typeBadge,
                { backgroundColor: colors.primary + "10" },
              ]}
            >
              <Text style={[styles.typeText, { color: colors.primary }]}>
                {race.type}
              </Text>
            </View>
            <Text style={[styles.classeText, { color: colors.muted }]}>
              {race.classe}
            </Text>
            <TVBadge channels={race.tvChannels} colors={colors} />
          </View>
        </View>
      </View>
      <CountdownBadge
        startDate={race.startDate}
        endDate={race.endDate}
        colors={colors}
      />
    </Pressable>
  );
}

export default function CalendarScreen() {
  const colors = useColors();
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>("all");

  const filteredRaces = useMemo(() => {
    const sorted = [...races].sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );
    if (filter === "all") return sorted;
    return sorted.filter((r) => r.type === filter);
  }, [filter]);

  const sections: RaceSection[] = useMemo(() => {
    const map = new Map<string, Race[]>();
    for (const race of filteredRaces) {
      const d = new Date(race.startDate + "T12:00:00Z");
      const monthKey = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
      if (!map.has(monthKey)) map.set(monthKey, []);
      map.get(monthKey)!.push(race);
    }
    return Array.from(map.entries()).map(([key, data]) => {
      const [year, month] = key.split("-").map(Number);
      return {
        title: `${MONTH_NAMES_FR[month]} ${year}`,
        monthIndex: month,
        data,
      };
    });
  }, [filteredRaces]);

  const handleRacePress = useCallback(
    (raceId: string) => {
      router.push({ pathname: "/race/[id]", params: { id: raceId } } as any);
    },
    [router]
  );

  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: "Toutes" },
    { key: "Classique", label: "Classiques" },
    { key: "Course par étapes", label: "Étapes" },
    { key: "Contre-la-montre", label: "CLM" },
  ];

  const totalRaces = filteredRaces.length;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Calendrier
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.muted }]}>
          {totalRaces} courses UCI WorldTour 2026
        </Text>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.filterRow}>
            <FlatList
              data={filters}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.key}
              contentContainerStyle={styles.filterContent}
              renderItem={({ item: f }) => (
                <FilterChip
                  label={f.label}
                  active={filter === f.key}
                  onPress={() => setFilter(f.key)}
                  colors={colors}
                />
              )}
            />
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View
            style={[
              styles.sectionHeader,
              { backgroundColor: colors.background },
            ]}
          >
            <Text
              style={[styles.sectionHeaderText, { color: colors.foreground }]}
            >
              {section.title}
            </Text>
            <View
              style={[
                styles.sectionCount,
                { backgroundColor: colors.primary + "18" },
              ]}
            >
              <Text
                style={[styles.sectionCountText, { color: colors.primary }]}
              >
                {section.data.length}
              </Text>
            </View>
          </View>
        )}
        renderItem={({ item }) => (
          <RaceRow
            race={item}
            colors={colors}
            onPress={() => handleRacePress(item.id)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        SectionSeparatorComponent={() => <View style={{ height: 4 }} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={true}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Aucune course dans cette catégorie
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
  filterRow: {
    paddingTop: 8,
    paddingBottom: 12,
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
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  sectionHeaderText: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  sectionCount: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  sectionCountText: {
    fontSize: 13,
    fontWeight: "700",
  },
  raceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  raceRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  raceLogo: {
    width: 28,
    height: 28,
    marginRight: 12,
    resizeMode: "contain",
  },
  raceFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  raceRowInfo: {
    flex: 1,
  },
  raceName: {
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 20,
  },
  raceMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
  },
  raceMeta: {
    fontSize: 12,
    lineHeight: 16,
  },
  raceBadgesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
    flexWrap: "wrap",
  },
  typeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  classeText: {
    fontSize: 11,
  },
  tvBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
  },
  tvBadgeText: {
    fontSize: 10,
    fontWeight: "600",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 15,
  },
});
