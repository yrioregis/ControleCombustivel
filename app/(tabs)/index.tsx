
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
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
import { getFuelPrices } from "../../src/services/fuelPriceService";
import { calculateFuelComparison } from "../../src/services/fuelComparisonService";
import type { FuelComparison } from "../../src/types/fuelPrice";

import { colors, spacing, borderRadius, typography, fontWeight, lineHeight } from "../../src/styles/theme";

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
  const [fuelComparison, setFuelComparison] =
  useState<FuelComparison | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);

      const [vehicle, statistics, consumption, fuelPrices] =
        await Promise.all([
          getVehicle(),
          getFuelStatistics(),
          getConsumptionByFuel(),
          getFuelPrices(),
        ]);

      setFuelComparison(
        fuelPrices ? calculateFuelComparison(fuelPrices) : null
      );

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
          <Image
            source={require("../../assets/icon.png")}
            style={styles.appIcon}
            resizeMode="contain"
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.greeting}>Abastecí</Text>

          <View style={styles.vehicleBadge}>
            <Text style={styles.vehicleName}>{data?.vehicleName}</Text>
          </View>
        </View>

        <Pressable
          style={styles.statusIcon}
          onPress={() => router.push("/veiculo")}
          accessibilityRole="button"
          accessibilityLabel="Gerenciar veículo"
        >
          <MaterialCommunityIcons
            name="cog-outline"
            size={22}
            color={colors.surface}
          />
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Visão Geral</Text>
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
                size={18}
                color={colors.primary}
              />
            </View>

            <Text style={styles.fuelLabel}>Gasolina</Text>

            <Text style={styles.consumptionValue}>
              {formatConsumption(data?.gasolineConsumption ?? null)}
            </Text>
          </View>

          <View style={styles.fuelCard}>
            <View style={styles.fuelIconEthanol}>
              <MaterialCommunityIcons
                name="leaf"
                size={18}
                color={colors.secondary}
              />
            </View>

            <Text style={styles.fuelLabel}>Etanol</Text>

            <Text style={styles.consumptionValue}>
              {formatConsumption(data?.ethanolConsumption ?? null)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.expenseCard}>
        <View style={styles.expenseIcon}>
          <MaterialCommunityIcons
            name="wallet-outline"
            size={26}
            color={colors.surface}
          />
        </View>

        <View style={styles.expenseContent}>
          <Text style={styles.expenseLabel}>Total Gasto</Text>

          <Text style={styles.expenseValue}>
            {formatCurrency(data?.totalCost ?? 0)}
          </Text>
        </View>
      </View>

      <Pressable
        style={styles.advantageCard}
        onPress={() => router.push("/(tabs)/comparador")}
        accessibilityRole="button"
        accessibilityLabel="Abrir comparador de combustíveis"
      >
        <View style={styles.advantageHeader}>
          <View style={styles.advantageIcon}>
            <MaterialCommunityIcons
              name="scale-balance"
              size={22}
              color={colors.primary}
            />
          </View>

          <View style={styles.advantageContent}>
            <Text style={styles.advantageTitle}>
              Combustível mais vantajoso
            </Text>

            {fuelComparison ? (
              <>
                <Text style={styles.advantageFuel}>
                  {fuelComparison.advantageousFuel === "ETANOL"
                    ? "Etanol"
                    : "Gasolina"}
                </Text>

                <Text style={styles.advantageDescription}>
                  Relação de preços: {fuelComparison.ratio.toFixed(2)}%
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.advantageFuel}>
                  Preços não cadastrados
                </Text>

                <Text style={styles.advantageDescription}>
                  Informe os preços para comparar os combustíveis.
                </Text>
              </>
            )}
          </View>

          <MaterialCommunityIcons
            name="chevron-right"
            size={24}
            color={colors.textSecondary}
          />
        </View>
      </Pressable>

      <View style={styles.statisticsGrid}>
        <View style={styles.statisticCard}>
          <View style={styles.statisticIcon}>
            <MaterialCommunityIcons
              name="fuel"
              size={20}
              color={colors.primary}
            />
          </View>

          <View style={styles.statisticContent}>
            <Text style={styles.statisticLabel}>Litros abastecidos</Text>

            <Text style={styles.statisticValue}>
              {(data?.totalLiters ?? 0).toFixed(2)} L
            </Text>
          </View>
        </View>

        <View style={styles.statisticCard}>
          <View style={styles.statisticIcon}>
            <MaterialCommunityIcons
              name="receipt-text-outline"
              size={20}
              color={colors.primary}
            />
          </View>

          <View style={styles.statisticContent}>
            <Text style={styles.statisticLabel}>Abastecimentos</Text>
            <Text style={styles.statisticValue}>
              {data?.totalRefuelings ?? 0}
            </Text>
          </View>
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
    paddingTop: 48,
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
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.xxl,
    gap: spacing.md,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  appIcon: {
    width: 60,
    height: 60,
  },

  headerText: {
    flex: 1,
  },

  greeting: {
    fontSize: typography.title,
    fontWeight: fontWeight.bold,
    color: colors.surface,
  },

  vehicleBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.border,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginTop: spacing.xs,
  },

  vehicleName: {
    fontSize: typography.caption,
    color: colors.primaryDark,
    fontWeight: fontWeight.semibold,
  },

  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.pill,
    backgroundColor: "rgba(255,255,255,0.15)",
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
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  consumptionCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },

  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },

  headingIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  cardTitle: {
    fontSize: typography.body,
    fontWeight: fontWeight.bold,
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
    padding: spacing.lg,
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: colors.border,
  },

  fuelIconGasoline: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },

  fuelIconEthanol: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.secondaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },

  fuelLabel: {
    fontSize: typography.body,
    color: colors.textSecondary,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.sm,
  },

  consumptionValue: {
    fontSize: typography.value,
    fontWeight: fontWeight.bold,
    color: colors.primaryDark,
  },
  expenseCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.md,
    gap: spacing.lg,
  },

  expenseIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  expenseContent: {
    flex: 1,
  },

  expenseLabel: {
    fontSize: typography.body,
    color: colors.primaryLight,
    fontWeight: fontWeight.semibold,
  },

  expenseValue: {
    fontSize: typography.value,
    fontWeight: fontWeight.bold,
    color: colors.surface,
    marginTop: spacing.xs,
  },

  statisticsGrid: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: spacing.md,
    marginBottom: spacing.md,
  },

  statisticCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },

  statisticIcon: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  statisticContent: {
    flex: 1,
  },

  statisticLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.sm,
  },

  statisticValue: {
    fontSize: typography.subtitle,
    fontWeight: fontWeight.bold,
    color: colors.primaryDark,
  },
  infoCard: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.lg,
    marginTop: spacing.md,
  },

  infoIcon: {
    width: 42,
    height: 42,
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
    fontWeight: fontWeight.bold,
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },

  infoText: {
    fontSize: typography.caption,
    lineHeight: lineHeight.normal,
    color: colors.textSecondary,
  },

  advantageCard: {
  backgroundColor: colors.surface,
  borderRadius: borderRadius.xl,
  padding: spacing.xl,
  borderWidth: 1,
  borderColor: colors.border,
  marginBottom: spacing.md,
},

advantageHeader: {
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.md,
},

advantageIcon: {
  width: 48,
  height: 48,
  borderRadius: borderRadius.md,
  backgroundColor: colors.primaryLight,
  justifyContent: "center",
  alignItems: "center",
},

advantageContent: {
  flex: 1,
},

advantageTitle: {
  fontSize: typography.caption,
  color: colors.textSecondary,
  fontWeight: fontWeight.semibold,
},

advantageFuel: {
  fontSize: typography.subtitle,
  fontWeight: fontWeight.bold,
  color: colors.primaryDark,
  marginTop: spacing.xs,
},

advantageDescription: {
  fontSize: typography.caption,
  color: colors.textSecondary,
  marginTop: spacing.xs,
},
});
