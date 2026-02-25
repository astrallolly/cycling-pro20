import { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  Linking,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { raceResults } from "@/data/results";

export default function ResultsScreen() {
  const colors = useColors();
  const [expandedRaceId, setExpandedRaceId] = useState<string | null>(null);

  // Animation d'ouverture/fermeture (Android + iOS)
  useEffect(() => {
    if (Platform.OS === "android") {
      (UIManager as any).setLayoutAnimationEnabledExperimental?.(true);
    }
  }, []);

  const toggleRace = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedRaceId((current) => (current === id ? null : id));
  };

  const getPodiumColor = (rank: number) => {
    if (rank === 1) return "#D4AF37"; // Or
    if (rank === 2) return "#A0A7C8"; // Argent plus marqué
    if (rank === 3) return "#CD7F32"; // Bronze
    return null;
  };

  const getMedal = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return null;
  };

  const getClassBadge = (uciClass: string) => {
    if (uciClass.includes("2.UWT")) {
      return { label: "WorldTour", variant: "primary" as const };
    }
    if (uciClass.includes("2.Pro")) {
      return { label: "ProSeries", variant: "outline" as const };
    }
    return undefined;
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Résultats
        </Text>
      </View>

      <FlatList
        data={raceResults}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isExpanded = expandedRaceId === item.id;
          const winner = item.generalClassification[0];
          const badge = getClassBadge(item.uciClass);

          return (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              {/* HEADER CLIQUABLE */}
              <Pressable
                onPress={() => toggleRace(item.id)}
                style={styles.pressableHeader}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.titleRow}>
                    <Text
                      style={[
                        styles.raceTitle,
                        { color: colors.foreground },
                      ]}
                      numberOfLines={1}
                    >
                      {item.year} · {item.name}
                    </Text>

                    {badge && (
                      <View
                        style={[
                          styles.classBadge,
                          {
                            backgroundColor:
                              badge.variant === "primary"
                                ? colors.primary
                                : "transparent",
                            borderColor: colors.primary,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.classBadgeText,
                            {
                              color:
                                badge.variant === "primary"
                                  ? "#ffffff"
                                  : colors.primary,
                            },
                          ]}
                        >
                          {badge.label}
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text
                    style={[
                      styles.raceSubtitle,
                      { color: colors.muted },
                    ]}
                    numberOfLines={1}
                  >
                    {item.countryFlag} · {item.totalDistance} · {item.uciClass}
                  </Text>

                  {/* VAINQUEUR MIS EN AVANT */}
                  <Text
                    style={[
                      styles.winnerText,
                      { color: "#D4AF37" },
                    ]}
                    numberOfLines={1}
                  >
                    🥇 {winner?.rider} ({winner?.team})
                  </Text>
                </View>

                <Text
                  style={[
                    styles.toggleText,
                    { color: colors.primary },
                  ]}
                >
                  {isExpanded ? "Masquer le top 10 ▲" : "Afficher le top 10 ▼"}
                </Text>
              </Pressable>

              {/* CONTENU DÉPLIABLE */}
              {isExpanded && (
                <>
                  <View
                    style={[
                      styles.tableHeader,
                      { borderBottomColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.colRank,
                        styles.headerText,
                        { color: colors.muted },
                      ]}
                    >
                      #
                    </Text>
                    <Text
                      style={[
                        styles.colRider,
                        styles.headerText,
                        { color: colors.muted },
                      ]}
                    >
                      Coureur
                    </Text>
                    <Text
                      style={[
                        styles.colGap,
                        styles.headerText,
                        { color: colors.muted },
                      ]}
                    >
                      Écart
                    </Text>
                  </View>

                  {item.generalClassification.map((row) => {
                    const podiumColor = getPodiumColor(row.rank);
                    const medal = getMedal(row.rank);
                    const isWinner = row.rank === 1;

                    return (
                      <View
                        key={row.rank}
                        style={[
                          styles.tableRow,
                          row.rank <= 3 && styles.podiumRow,
                        ]}
                      >
                        <Text
                          style={[
                            styles.colRank,
                            styles.rowText,
                            {
                              color: podiumColor ?? colors.muted,
                            },
                          ]}
                        >
                          {medal ? medal : row.rank}
                        </Text>

                        <View style={styles.riderCell}>
                          <Text
                            style={[
                              styles.riderName,
                              {
                                color: podiumColor ?? colors.foreground,
                              },
                            ]}
                            numberOfLines={1}
                          >
                            {row.rider}
                          </Text>

                          <Text
                            style={[
                              styles.teamName,
                              { color: colors.muted },
                            ]}
                            numberOfLines={1}
                          >
                            {row.team}
                          </Text>
                        </View>

                        <Text
                          style={[
                            styles.colGap,
                            styles.rowText,
                            {
                              color: isWinner
                                ? colors.muted
                                : podiumColor ?? colors.foreground,
                            },
                          ]}
                        >
                          {isWinner ? item.winnerTime : `+${row.gap}`}
                        </Text>
                      </View>
                    );
                  })}

                  <Pressable onPress={() => Linking.openURL(item.pcsUrl.gc)}>
                    <Text
                      style={[
                        styles.sourceText,
                        { color: colors.primary },
                      ]}
                    >
                      Voir le classement complet sur ProCyclingStats ↗
                    </Text>
                  </Pressable>
                </>
              )}
            </View>
          );
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  pressableHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  cardHeader: {
    marginBottom: 10,
    gap: 2,
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  classBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  classBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  toggleText: {
    fontSize: 12,
    fontWeight: "600",
  },
  raceTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  raceSubtitle: {
    fontSize: 13,
  },
  winnerText: {
    fontSize: 13,
    fontWeight: "600",
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginTop: 6,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
  },
  podiumRow: {
    marginTop: 2,
    marginBottom: 2,
    paddingHorizontal: 4,
    backgroundColor: "transparent",
  },
  headerText: {
    fontSize: 11,
    fontWeight: "600",
  },
  rowText: {
    fontSize: 13,
  },
  colRank: {
    width: 32,
    textAlign: "right",
    marginRight: 8,
  },
  colRider: {
    flex: 1,
  },
  colGap: {
    width: 60,
    textAlign: "right",
    marginLeft: 8,
  },
  riderCell: {
    flex: 1,
    marginRight: 8,
  },
  riderName: {
    fontSize: 13,
    fontWeight: "600",
  },
  teamName: {
    fontSize: 11,
  },
  sourceText: {
    marginTop: 8,
    fontSize: 11,
  },
});
