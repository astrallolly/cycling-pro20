import { useCallback, useEffect, useState } from "react";
import { Text, View, ScrollView, Switch, StyleSheet, Platform, Pressable } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useThemeContext } from "@/lib/theme-provider";
import { IconSymbol } from "@/components/ui/icon-symbol";

const APP_VERSION = "1.0.0";
const LAST_UPDATE = "23 février 2026";
const THEME_STORAGE_KEY = "@cycling_pro_theme";
const NOTIF_STORAGE_KEY = "@cycling_pro_notifications";
const NOTIF_NEWS_KEY = "@cycling_pro_notif_news";
const NOTIF_RACES_KEY = "@cycling_pro_notif_races";

function SettingsSection({ title, children, colors }: { title: string; children: React.ReactNode; colors: any }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.muted }]}>{title}</Text>
      <View style={[styles.sectionContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {children}
      </View>
    </View>
  );
}

function SettingsRow({
  icon,
  iconColor,
  label,
  value,
  rightElement,
  colors,
  isLast,
}: {
  icon: any;
  iconColor?: string;
  label: string;
  value?: string;
  rightElement?: React.ReactNode;
  colors: any;
  isLast?: boolean;
}) {
  return (
    <>
      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <View style={[styles.iconContainer, { backgroundColor: (iconColor || colors.primary) + "18" }]}>
            <IconSymbol name={icon} size={18} color={iconColor || colors.primary} />
          </View>
          <Text style={[styles.rowLabel, { color: colors.foreground }]}>{label}</Text>
        </View>
        {value && <Text style={[styles.rowValue, { color: colors.muted }]}>{value}</Text>}
        {rightElement}
      </View>
      {!isLast && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
    </>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const { colorScheme, setColorScheme } = useThemeContext();
  const [isDark, setIsDark] = useState(colorScheme === "dark");
  const [notifsEnabled, setNotifsEnabled] = useState(true);
  const [notifNews, setNotifNews] = useState(true);
  const [notifRaces, setNotifRaces] = useState(true);

  useEffect(() => {
    setIsDark(colorScheme === "dark");
  }, [colorScheme]);

  // Load saved settings on mount
  useEffect(() => {
    (async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === "dark" || savedTheme === "light") {
          setColorScheme(savedTheme);
          setIsDark(savedTheme === "dark");
        }
        const savedNotifs = await AsyncStorage.getItem(NOTIF_STORAGE_KEY);
        if (savedNotifs !== null) setNotifsEnabled(savedNotifs === "true");
        const savedNotifNews = await AsyncStorage.getItem(NOTIF_NEWS_KEY);
        if (savedNotifNews !== null) setNotifNews(savedNotifNews === "true");
        const savedNotifRaces = await AsyncStorage.getItem(NOTIF_RACES_KEY);
        if (savedNotifRaces !== null) setNotifRaces(savedNotifRaces === "true");
      } catch (e) {
        // Silently fail
      }
    })();
  }, []);

  const handleThemeToggle = useCallback(
    async (value: boolean) => {
      const newScheme = value ? "dark" : "light";
      setIsDark(value);
      setColorScheme(newScheme);
      try {
        await AsyncStorage.setItem(THEME_STORAGE_KEY, newScheme);
      } catch (e) {
        // Silently fail
      }
    },
    [setColorScheme]
  );

  const handleNotifsToggle = useCallback(async (value: boolean) => {
    setNotifsEnabled(value);
    try {
      await AsyncStorage.setItem(NOTIF_STORAGE_KEY, String(value));
      if (!value) {
        // Désactiver toutes les sous-notifications
        setNotifNews(false);
        setNotifRaces(false);
        await AsyncStorage.setItem(NOTIF_NEWS_KEY, "false");
        await AsyncStorage.setItem(NOTIF_RACES_KEY, "false");
      }
    } catch (e) {}
  }, []);

  const handleNotifNewsToggle = useCallback(async (value: boolean) => {
    setNotifNews(value);
    try {
      await AsyncStorage.setItem(NOTIF_NEWS_KEY, String(value));
      if (value && !notifsEnabled) {
        setNotifsEnabled(true);
        await AsyncStorage.setItem(NOTIF_STORAGE_KEY, "true");
      }
    } catch (e) {}
  }, [notifsEnabled]);

  const handleNotifRacesToggle = useCallback(async (value: boolean) => {
    setNotifRaces(value);
    try {
      await AsyncStorage.setItem(NOTIF_RACES_KEY, String(value));
      if (value && !notifsEnabled) {
        setNotifsEnabled(true);
        await AsyncStorage.setItem(NOTIF_STORAGE_KEY, "true");
      }
    } catch (e) {}
  }, [notifsEnabled]);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Paramètres</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Apparence */}
        <SettingsSection title="APPARENCE" colors={colors}>
          <SettingsRow
            icon={isDark ? "moon.fill" : "sun.max.fill"}
            iconColor={isDark ? "#8B5CF6" : "#F59E0B"}
            label="Mode sombre"
            colors={colors}
            isLast={true}
            rightElement={
              <Switch
                value={isDark}
                onValueChange={handleThemeToggle}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
        </SettingsSection>

        {/* Notifications */}
        <SettingsSection title="NOTIFICATIONS" colors={colors}>
          <SettingsRow
            icon="bell.fill"
            iconColor="#EF4444"
            label="Activer les notifications"
            colors={colors}
            rightElement={
              <Switch
                value={notifsEnabled}
                onValueChange={handleNotifsToggle}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <SettingsRow
            icon="newspaper.fill"
            iconColor="#3B82F6"
            label="Actualités cyclisme"
            colors={colors}
            rightElement={
              <Switch
                value={notifNews && notifsEnabled}
                onValueChange={handleNotifNewsToggle}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
                disabled={!notifsEnabled}
              />
            }
          />
          <SettingsRow
            icon="flag.fill"
            iconColor="#F59E0B"
            label="Rappels de courses"
            colors={colors}
            isLast={true}
            rightElement={
              <Switch
                value={notifRaces && notifsEnabled}
                onValueChange={handleNotifRacesToggle}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
                disabled={!notifsEnabled}
              />
            }
          />
        </SettingsSection>

        <View style={[styles.notifInfo, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.notifInfoText, { color: colors.muted }]}>
            Les notifications vous alertent des nouvelles actualités provenant de sources officielles (Cyclingnews, L'Équipe, UCI.org) et vous rappellent la veille du départ des courses.
          </Text>
        </View>

        {/* Application */}
        <SettingsSection title="APPLICATION" colors={colors}>
          <SettingsRow
            icon="info.circle.fill"
            label="Version"
            value={APP_VERSION}
            colors={colors}
          />
          <SettingsRow
            icon="clock.fill"
            label="Dernière mise à jour"
            value={LAST_UPDATE}
            colors={colors}
            isLast={true}
          />
        </SettingsSection>

        {/* À propos */}
        <SettingsSection title="À PROPOS" colors={colors}>
          <View style={styles.aboutContent}>
            <Text style={[styles.aboutTitle, { color: colors.foreground }]}>CyclePro</Text>
            <Text style={[styles.aboutText, { color: colors.muted }]}>
              Application de suivi des courses cyclistes UCI WorldTour. Toutes les données
              proviennent de sources officielles vérifiées.
            </Text>
            <View style={[styles.aboutDivider, { backgroundColor: colors.border }]} />
            <Text style={[styles.aboutSubtitle, { color: colors.foreground }]}>Sources de données</Text>
            <View style={styles.sourcesList}>
              <Text style={[styles.sourceItem, { color: colors.muted }]}>• UCI.org (calendrier officiel)</Text>
              <Text style={[styles.sourceItem, { color: colors.muted }]}>• Sites officiels des courses</Text>
              <Text style={[styles.sourceItem, { color: colors.muted }]}>• ProCyclingStats (complément)</Text>
              <Text style={[styles.sourceItem, { color: colors.muted }]}>• Communiqués officiels d'équipes</Text>
              <Text style={[styles.sourceItem, { color: colors.muted }]}>• Médias spécialisés reconnus</Text>
            </View>
            <View style={[styles.aboutDivider, { backgroundColor: colors.border }]} />
            <Text style={[styles.disclaimerText, { color: colors.muted }]}>
              Aucune donnée issue de blogs, forums, rumeurs ou réseaux sociaux non officiels
              n'est utilisée. Les listes de départ ne sont affichées que lorsqu'elles sont
              officiellement confirmées par l'organisateur de la course.
            </Text>
          </View>
        </SettingsSection>

        {/* Évolution future */}
        <SettingsSection title="PROCHAINEMENT" colors={colors}>
          <View style={styles.futureContent}>
            <View style={styles.futureItem}>
              <IconSymbol name="trophy.fill" size={20} color={colors.accent} />
              <View style={styles.futureTextGroup}>
                <Text style={[styles.futureTitle, { color: colors.foreground }]}>Onglet Résultats</Text>
                <Text style={[styles.futureDesc, { color: colors.muted }]}>
                  Résultats officiels des courses avec nom du vainqueur et données vérifiées.
                </Text>
              </View>
            </View>
          </View>
        </SettingsSection>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionContent: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  rowValue: {
    fontSize: 15,
  },
  divider: {
    height: 0.5,
    marginLeft: 60,
  },
  aboutContent: {
    padding: 16,
  },
  aboutTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 20,
  },
  aboutDivider: {
    height: 1,
    marginVertical: 14,
  },
  aboutSubtitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  sourcesList: {
    gap: 4,
  },
  sourceItem: {
    fontSize: 14,
    lineHeight: 20,
  },
  disclaimerText: {
    fontSize: 13,
    lineHeight: 18,
    fontStyle: "italic",
  },
  futureContent: {
    padding: 16,
  },
  futureItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  futureTextGroup: {
    flex: 1,
  },
  futureTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  futureDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  notifInfo: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 24,
  },
  notifInfoText: {
    fontSize: 13,
    lineHeight: 18,
    fontStyle: "italic",
  },
});
