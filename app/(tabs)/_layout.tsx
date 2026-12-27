
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#14532D",
        tabBarInactiveTintColor: "#64748B",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E2E8F0",
          height: 64 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarLabel: "Início",
          tabBarIcon: ({ focused, size }) => (
            <MaterialCommunityIcons
              name="view-dashboard-outline"
              size={size}
              color={focused ? "#14532D" : "#64748B"}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="abastecimentos"
        options={{
          title: "Abastecimentos",
          tabBarLabel: "Abastecer",
          tabBarIcon: ({ focused, size }) => (
            <MaterialCommunityIcons
              name="gas-station-outline"
              size={size}
              color={focused ? "#14532D" : "#64748B"}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="historico"
        options={{
          title: "Histórico",
          tabBarLabel: "Histórico",
          tabBarIcon: ({ focused, size }) => (
            <MaterialCommunityIcons
              name="history"
              size={size}
              color={focused ? "#14532D" : "#64748B"}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="relatorios"
        options={{
          title: "Relatórios",
          tabBarLabel: "Relatórios",
          tabBarIcon: ({ focused, size }) => (
            <MaterialCommunityIcons
              name="chart-box-outline"
              size={size}
              color={focused ? "#14532D" : "#64748B"}
            />
          ),
        }}
      />
    </Tabs>
  );
}
