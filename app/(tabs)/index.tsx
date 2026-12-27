
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { getVehicle } from "../../src/services/vehicleService";
import { getFuelStatistics } from "../../src/services/fuelStatisticsService";
import { getConsumptionByFuel } from "../../src/services/consumptionByFuelService";

import {
  colors,
  spacing,
  borderRadius,
  typography,
} from "../../src/styles/theme";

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
    return value !== null ? value.toFixed(2) : "--";
  }

  if (loading && !data) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando indicadores...</Text>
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
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="car-outline"
            size={26}
            color={colors.primary}
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.greeting}>Controle Combustível</Text>
          <Text style={styles.vehicleName}>{data?.vehicleName}</Text>
        </View>

        <Pressable
          style={styles.statusIcon}
          onPress={() => router.push("/veiculo")}
          accessibilityRole="button"
          accessibilityLabel="Gerenciar veículo"
        >
          <MaterialCommunityIcons
            name="cog-outline"
            size={20}
            color={colors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Visão geral</Text>

        <View style={styles.updatedBadge}>
          <View style={styles.updatedDot} />
          <Text style={styles.updatedText}>Atualizado</Text>
        </View>
      </View>

      <View style={styles.consumptionCard}>
        <View style={styles.cardHeading}>
          <View style={styles.headingIcon}>
            <MaterialCommunityIcons
              name="chart-line"
              size={20}
              color={colors.primary}
            />
          </View>

          <Text style={styles.cardTitle}>
            Rendimento por combustível
          </Text>
        </View>

        <View style={styles.consumptionGrid}>
          <View style={styles.fuelCard}>
            <View style={styles.fuelIconGasoline}>
              <MaterialCommunityIcons
                name="gas-station"
                size={20}
                color={colors.primary}
              />
            </View>

            <Text style={styles.fuelLabel}>Gasolina</Text>

            <Text style={styles.consumptionValue}>
              {formatConsumption(data?.gasolineConsumption ?? null)}
            </Text>

            <Text style={styles.unitLabel}>km/l</Text>
          </View>

          <View style={styles.fuelCard}>
            <View style={styles.fuelIconEthanol}>
              <MaterialCommunityIcons
                name="leaf"
                size={20}
                color={colors.secondary}
              />
            </View>

            <Text style={styles.fuelLabel}>Etanol</Text>

            <Text style={styles.consumptionValue}>
              {formatConsumption(data?.ethanolConsumption ?? null)}
            </Text>

            <Text style={styles.unitLabel}>km/l</Text>
          </View>
        </View>
      </View>

      <View style={styles.expenseCard}>
        <View style={styles.expenseIcon}>
          <MaterialCommunityIcons
            name="wallet-outline"
            size={22}
            color={colors.primary}
          />
        </View>

        <Text style={styles.expenseLabel}>Total gasto</Text>

        <Text style={styles.expenseValue}>
          {formatCurrency(data?.totalCost ?? 0)}
        </Text>

        <Text style={styles.expenseDescription}>
          Valor acumulado em abastecimentos
        </Text>
      </View>

      <View style={styles.statisticsGrid}>
        <View style={styles.statisticCard}>
          <View style={styles.statisticIcon}>
            <MaterialCommunityIcons
              name="fuel"
              size={20}
              color={colors.primary}
            />
          </View>

          <Text style={styles.statisticLabel}>Litros abastecidos</Text>

          <Text style={styles.statisticValue}>
            {(data?.totalLiters ?? 0).toFixed(2)} L
          </Text>
        </View>

        <View style={styles.statisticCard}>
          <View style={styles.statisticIcon}>
            <MaterialCommunityIcons
              name="receipt-text-outline"
              size={20}
              color={colors.primary}
            />
          </View>

          <Text style={styles.statisticLabel}>Abastecimentos</Text>

          <Text style={styles.statisticValue}>
            {data?.totalRefuelings ?? 0}
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <MaterialCommunityIcons
            name="information-outline"
            size={22}
            color={colors.primary}
          />
        </View>

        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Acompanhe seu veículo</Text>

          <Text style={styles.infoText}>
            Registre seus abastecimentos para acompanhar o consumo,
            a autonomia e os gastos com combustível.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxxl,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.xxl,
    gap: spacing.md,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    fontSize: typography.title,
    fontWeight: "700",
    color: colors.primaryDark,
  },
  vehicleName: {
    fontSize: typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  statusIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.pill,
    backgroundColor: "#CCFBF1",
    justifyContent: "center",
    alignItems: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.subtitle,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  updatedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
    gap: spacing.xs,
  },
  updatedDot: {
    width: 7,
    height: 7,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.secondary,
  },
  updatedText: {
    fontSize: typography.caption,
    color: colors.primaryDark,
    fontWeight: "600",
  },
  consumptionCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  headingIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: typography.body,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  consumptionGrid: {
    flexDirection: "row",
    gap: spacing.md,
  },
  fuelCard: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: "flex-start",
  },
  fuelIconGasoline: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  fuelIconEthanol: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: "#CCFBF1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  fuelLabel: {
    fontSize: typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  consumptionValue: {
    fontSize: typography.value,
    fontWeight: "700",
    color: colors.primaryDark,
  },
  unitLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  expenseCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  expenseIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  expenseLabel: {
    fontSize: typography.body,
    color: colors.primaryDark,
    fontWeight: "600",
  },
  expenseValue: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.primaryDark,
    marginTop: spacing.xs,
  },
  expenseDescription: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  statisticsGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statisticCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statisticIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  statisticLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  statisticValue: {
    fontSize: typography.subtitle,
    fontWeight: "700",
    color: colors.primaryDark,
  },
  infoCard: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    marginTop: spacing.md,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: typography.body,
    fontWeight: "700",
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  infoText: {
    fontSize: typography.caption,
    lineHeight: 20,
    color: colors.textSecondary,
  },
});
