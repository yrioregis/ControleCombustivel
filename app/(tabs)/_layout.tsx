
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors, fontWeight } from "../../src/styles/theme";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: fontWeight.semibold,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarLabel: "Início",
          tabBarIcon: ({ size, focused }) => (
            <MaterialCommunityIcons
              name="view-dashboard-outline"
              size={size}
              color={focused ? colors.primary : colors.textSecondary}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="abastecimentos"
        options={{
          title: "Abastecimentos",
          tabBarLabel: "Abastecer",
          tabBarIcon: ({ size, focused }) => (
            <MaterialCommunityIcons
              name="gas-station-outline"
              size={size}
              color={focused ? colors.primary : colors.textSecondary}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="historico"
        options={{
          title: "Histórico",
          tabBarLabel: "Histórico",
          tabBarIcon: ({ size, focused }) => (
            <MaterialCommunityIcons
              name="history"
              size={size}
              color={focused ? colors.primary : colors.textSecondary}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="relatorios"
        options={{
          title: "Relatórios",
          tabBarLabel: "Relatórios",
          tabBarIcon: ({ size, focused }) => (
            <MaterialCommunityIcons
              name="chart-box-outline"
              size={size}
              color={focused ? colors.primary : colors.textSecondary}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="comparador"
        options={{
          title: "Comparador",
          tabBarLabel: "Comparador",
          tabBarIcon: ({ size, focused }) => (
            <MaterialCommunityIcons
              name="scale-balance"
              size={size}
              color={focused ? colors.primary : colors.textSecondary}
            />
          ),
        }}
      />
    </Tabs>
  );
}
