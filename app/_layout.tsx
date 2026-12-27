import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { initializeDatabase } from "../src/database/database";

export default function RootLayout() {
  const [databaseReady, setDatabaseReady] = useState(false);
  const [databaseError, setDatabaseError] = useState<string | null>(null);

  useEffect(() => {
    async function setupDatabase() {
      try {
        await initializeDatabase();
        setDatabaseReady(true);
      } catch (error) {
        console.error("Erro ao inicializar o banco:", error);
        setDatabaseError("Não foi possível inicializar o banco de dados.");
      }
    }

    setupDatabase();
  }, []);

  if (databaseError) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{databaseError}</Text>
      </View>
    );
  }

  if (!databaseReady) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#14532D" />
        <Text style={styles.loading}>Inicializando aplicativo...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loading: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748B",
  },
  error: {
    fontSize: 15,
    color: "#B91C1C",
    textAlign: "center",
  },
});