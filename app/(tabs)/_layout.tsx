import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Platform } from "react-native";
import { useColors } from "@/hooks/use-colors";

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 56 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        tabBarInactiveTintColor: colors.muted,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
        },
      }}
    >
      <Tabs.Screen
  name="index"
  options={{
    title: "Accueil",
    tabBarIcon: ({ color }) => (
      <IconSymbol size={26} name="house.fill" color={color} />
    ),
  }}
/>

     <Tabs.Screen
  name="results"
  options={{
    title: "Résultats",
    tabBarIcon: ({ color }) => (
      <IconSymbol size={26} name="trophy.fill" color={color} />
    ),
  }}
/>

<Tabs.Screen
  name="news"
  options={{
    title: "Actualités",
    tabBarIcon: ({ color }) => (
      <IconSymbol size={26} name="newspaper.fill" color={color} />
    ),
  }}
/>

<Tabs.Screen
  name="calendar"
  options={{
    title: "Calendrier",
    tabBarIcon: ({ color }) => (
      <IconSymbol size={26} name="calendar.badge.clock" color={color} />
    ),
  }}
/>

<Tabs.Screen
  name="settings"
  options={{
    title: "Paramètres",
    tabBarIcon: ({ color }) => (
      <IconSymbol size={26} name="gearshape.fill" color={color} />
    ),
  }}
/>
    </Tabs>
  );
}
