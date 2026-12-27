
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
        options={{ title: "Início", tabBarLabel: "Início" }}
      />

      <Tabs.Screen
        name="abastecimentos"
        options={{ title: "Abastecimentos", tabBarLabel: "Abastecer" }}
      />

      <Tabs.Screen
        name="historico"
        options={{ title: "Histórico", tabBarLabel: "Histórico" }}
      />

      <Tabs.Screen
        name="relatorios"
        options={{ title: "Relatórios", tabBarLabel: "Relatórios" }}
      />
    </Tabs>
  );
}
