
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";

import { getVehicle } from "../../src/services/vehicleService";
import { getFuelStatistics } from "../../src/services/fuelStatisticsService";
import { getConsumptionByFuel } from "../../src/services/consumptionByFuelService";

interface DashboardData {
  vehicleName: string;
  gasolineConsumption: number | null;
  ethanolConsumption: number | null;
  totalCost: number;
  totalLiters: number;
  totalRefuelings: number;
}

export default function DashboardScreen() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);

      const [vehicle, statistics, consumption] = await Promise.all([
        getVehicle(),
        getFuelStatistics(),
        getConsumptionByFuel(),
      ]);

      setData({
        vehicleName: vehicle?.name ?? "Veículo não cadastrado",
        gasolineConsumption: consumption.GASOLINA.averageConsumption,
        ethanolConsumption: consumption.ETANOL.averageConsumption,
        totalCost: statistics.totalCost,
        totalLiters: statistics.totalLiters,
        totalRefuelings: statistics.totalRefuelings,
      });
    } catch (error) {
      console.error("Erro ao carregar dashboard:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  function formatCurrency(value: number) {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatConsumption(value: number | null) {
    return value !== null ? `${value.toFixed(2)} km/l` : "--";
  }

  if (loading && !data) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#14532D" />
        <Text style={styles.subtitle}>Carregando indicadores...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={loadDashboard}
          colors={["#14532D"]}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Controle Combustível</Text>
        <Text style={styles.vehicleName}>
          {data?.vehicleName}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Visão geral</Text>

      <View style={styles.grid}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Consumo médio — Gasolina</Text>
          <Text style={styles.cardValue}>
            {formatConsumption(data?.gasolineConsumption ?? null)}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Consumo médio — Etanol</Text>
          <Text style={styles.cardValue}>
            {formatConsumption(data?.ethanolConsumption ?? null)}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Total gasto</Text>
          <Text style={styles.cardValue}>
            {formatCurrency(data?.totalCost ?? 0)}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Litros abastecidos</Text>
          <Text style={styles.cardValue}>
            {(data?.totalLiters ?? 0).toFixed(2)} L
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Abastecimentos</Text>
          <Text style={styles.cardValue}>
            {data?.totalRefuelings ?? 0}
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Acompanhe seu veículo</Text>
        <Text style={styles.infoText}>
          Registre seus abastecimentos para acompanhar o consumo,
          a autonomia e os gastos com combustível.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 20,
    paddingTop: 32,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    marginBottom: 28,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "700",
    color: "#14532D",
  },
  vehicleName: {
    fontSize: 15,
    color: "#64748B",
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 14,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  card: {
    width: "48%",
    minHeight: 112,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardLabel: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 10,
  },
  cardValue: {
    fontSize: 19,
    fontWeight: "700",
    color: "#14532D",
  },
  infoCard: {
    backgroundColor: "#DCFCE7",
    borderRadius: 12,
    padding: 18,
    marginTop: 24,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#166534",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
    color: "#166534",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 12,
  },
});
