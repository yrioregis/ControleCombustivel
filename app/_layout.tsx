import { useEffect, useState } from "react";
import { Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors, fontWeight, typography } from "../src/styles/theme";
import {
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { initializeDatabase } from "../src/database/database";
import { getVehicle } from "../src/services/vehicleService";

export default function RootLayout() {
  const [databaseReady, setDatabaseReady] = useState(false);
  const [databaseError, setDatabaseError] = useState<string | null>(null);
  const [vehicleExists, setVehicleExists] = useState<boolean | null>(null);

  const segments = useSegments();

  useEffect(() => {
    async function setupDatabase() {
      try {
        await initializeDatabase();

        const vehicle = await getVehicle();

        setVehicleExists(vehicle !== null);
        setDatabaseReady(true);
      } catch (error) {
        console.error("Erro ao inicializar o aplicativo:", error);
        setDatabaseError("Não foi possível inicializar o aplicativo.");
      }
    }

    setupDatabase();
  }, []);

  useEffect(() => {
  if (!databaseReady) {
    return;
  }

  let cancelled = false;

  async function checkVehicle() {
    try {
      const vehicle = await getVehicle();

      if (cancelled) {
        return;
      }

      const currentRoute = segments[0];

      if (!vehicle && currentRoute !== "veiculo") {
        router.replace("/veiculo");
        return;
      }

    } catch (error) {
      console.error("Erro ao verificar veículo:", error);
    }
  }

  checkVehicle();

  return () => {
    cancelled = true;
  };
}, [databaseReady, segments]);

  if (databaseError) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{databaseError}</Text>
      </View>
    );
  }

  if (!databaseReady || vehicleExists === null) {
  return (
    <View style={styles.splashContainer}>
      <Image
        source={require("../assets/splash-icon.png")}
        style={styles.splashLogo}
        resizeMode="contain"
      />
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
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loading: {
    marginTop: 12,
    fontSize: typography.body,
    color: colors.textSecondary,
  },
  error: {
    fontSize: typography.buttonLarge,
    color: colors.errorDark,
    textAlign: "center",
  },
  splashContainer: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  splashLogo: {
    width: 220,
    height: 220,
  },
});