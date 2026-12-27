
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
import { useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { getFuelReport } from "../../src/services/fuelReportService";
import { getConsumptionByFuel } from "../../src/services/consumptionByFuelService";

import type {
  FuelReport,
  FuelReportFilter,
} from "../../src/services/fuelReportService";

import {
  colors,
  spacing,
  borderRadius,
  typography,
} from "../../src/styles/theme";

interface ReportData {
  fuelReport: FuelReport;
  gasolineConsumption: number | null;
  ethanolConsumption: number | null;
}

type ReportPeriod = FuelReportFilter["period"];

const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export default function RelatoriosScreen() {
  const today = new Date();

  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  const [period, setPeriod] = useState<ReportPeriod>("ALL");
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);

      let filter: FuelReportFilter;

      switch (period) {
        case "CURRENT_MONTH":
          filter = { period: "CURRENT_MONTH" };
          break;

        case "MONTH":
          filter = {
            period: "MONTH",
            month: selectedMonth,
            year: selectedYear,
          };
          break;

        case "YEAR":
          filter = {
            period: "YEAR",
            year: selectedYear,
          };
          break;

        default:
          filter = { period: "ALL" };
      }

      const [fuelReport, consumption] = await Promise.all([
        getFuelReport(filter),
        getConsumptionByFuel(),
      ]);

      setData({
        fuelReport,
        gasolineConsumption: consumption.GASOLINA.averageConsumption,
        ethanolConsumption: consumption.ETANOL.averageConsumption,
      });
    } catch (error) {
      console.error("Erro ao carregar relatórios:", error);
    } finally {
      setLoading(false);
    }
  }, [period, selectedMonth, selectedYear]);

  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [loadReports])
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

  function getPeriodDescription() {
    switch (period) {
      case "CURRENT_MONTH":
        return `Referente a ${MONTHS[today.getMonth()]} de ${today.getFullYear()}`;

      case "MONTH":
        return `Referente a ${MONTHS[selectedMonth - 1]} de ${selectedYear}`;

      case "YEAR":
        return `Referente ao ano de ${selectedYear}`;

      default:
        return "Referente a todo o histórico";
    }
  }

  const totalCost =
    (data?.fuelReport.GASOLINA.totalCost ?? 0) +
    (data?.fuelReport.ETANOL.totalCost ?? 0);

  const totalRefuelings =
    (data?.fuelReport.GASOLINA.totalRefuelings ?? 0) +
    (data?.fuelReport.ETANOL.totalRefuelings ?? 0);

  if (loading && !data) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando relatórios...</Text>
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
          onRefresh={loadReports}
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Relatórios</Text>
        <Text style={styles.subtitle}>
          Analise o consumo e os gastos com combustível.
        </Text>
      </View>

      <View style={styles.sectionHeading}>
        <View style={styles.headingIcon}>
          <MaterialCommunityIcons
            name="calendar-range"
            size={20}
            color={colors.primary}
          />
        </View>
        <Text style={styles.sectionTitle}>Período do relatório</Text>
      </View>

      <View style={styles.filterContainer}>
        <View style={styles.periodOptions}>
          {(
            [
              ["ALL", "Todo o período"],
              ["CURRENT_MONTH", "Mês atual"],
              ["MONTH", "Mês específico"],
              ["YEAR", "Ano específico"],
            ] as const
          ).map(([value, label]) => (
            <Pressable
              key={value}
              style={[
                styles.periodButton,
                period === value && styles.periodButtonActive,
              ]}
              onPress={() => setPeriod(value)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  period === value && styles.periodButtonTextActive,
                ]}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>

        {period === "MONTH" && (
          <View style={styles.selectionContainer}>
            <Text style={styles.filterLabel}>Selecione o mês</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.monthOptions}
            >
              {MONTHS.map((month, index) => {
                const monthNumber = index + 1;
                const selected = selectedMonth === monthNumber;

                return (
                  <Pressable
                    key={month}
                    style={[
                      styles.monthButton,
                      selected && styles.monthButtonActive,
                    ]}
                    onPress={() => setSelectedMonth(monthNumber)}
                  >
                    <Text
                      style={[
                        styles.monthButtonText,
                        selected && styles.monthButtonTextActive,
                      ]}
                    >
                      {month.substring(0, 3)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.filterLabel}>Selecione o ano</Text>

            <View style={styles.yearSelector}>
              <Pressable
                style={styles.yearButton}
                onPress={() => setSelectedYear((year) => year - 1)}
              >
                <Text style={styles.yearButtonText}>−</Text>
              </Pressable>

              <Text style={styles.selectedYear}>{selectedYear}</Text>

              <Pressable
                style={[
                  styles.yearButton,
                  selectedYear >= today.getFullYear() &&
                    styles.yearButtonDisabled,
                ]}
                disabled={selectedYear >= today.getFullYear()}
                onPress={() => setSelectedYear((year) => year + 1)}
              >
                <Text style={styles.yearButtonText}>+</Text>
              </Pressable>
            </View>
          </View>
        )}

        {period === "YEAR" && (
          <View style={styles.selectionContainer}>
            <Text style={styles.filterLabel}>Selecione o ano</Text>

            <View style={styles.yearSelector}>
              <Pressable
                style={styles.yearButton}
                onPress={() => setSelectedYear((year) => year - 1)}
              >
                <Text style={styles.yearButtonText}>−</Text>
              </Pressable>

              <Text style={styles.selectedYear}>{selectedYear}</Text>

              <Pressable
                style={[
                  styles.yearButton,
                  selectedYear >= today.getFullYear() &&
                    styles.yearButtonDisabled,
                ]}
                disabled={selectedYear >= today.getFullYear()}
                onPress={() => setSelectedYear((year) => year + 1)}
              >
                <Text style={styles.yearButtonText}>+</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={styles.periodDescription}>
          <MaterialCommunityIcons
            name="information-outline"
            size={16}
            color={colors.primary}
          />
          <Text style={styles.periodDescriptionText}>
            {getPeriodDescription()}
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View style={styles.headingIcon}>
          <MaterialCommunityIcons
            name="chart-line"
            size={20}
            color={colors.primary}
          />
        </View>
        <Text style={styles.sectionTitle}>Consumo médio histórico</Text>
      </View>

      <Text style={styles.sectionDescription}>
        Calculado com base nos intervalos válidos de tanque cheio,
        independentemente do período selecionado.
      </Text>

      <View style={styles.consumptionGrid}>
        <View style={styles.consumptionCard}>
          <View style={styles.gasolineIcon}>
            <MaterialCommunityIcons
              name="gas-station"
              size={21}
              color={colors.primary}
            />
          </View>
          <Text style={styles.cardLabel}>Gasolina</Text>
          <Text style={styles.consumptionValue}>
            {formatConsumption(data?.gasolineConsumption ?? null)}
          </Text>
        </View>

        <View style={styles.consumptionCard}>
          <View style={styles.ethanolIcon}>
            <MaterialCommunityIcons
              name="leaf"
              size={21}
              color={colors.secondary}
            />
          </View>
          <Text style={styles.cardLabel}>Etanol</Text>
          <Text style={styles.consumptionValue}>
            {formatConsumption(data?.ethanolConsumption ?? null)}
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View style={styles.headingIcon}>
          <MaterialCommunityIcons
            name="wallet-outline"
            size={20}
            color={colors.primary}
          />
        </View>
        <Text style={styles.sectionTitle}>Gastos e abastecimentos</Text>
      </View>

      <Text style={styles.sectionDescription}>
        {getPeriodDescription()}
      </Text>

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Gasto total</Text>
        <Text style={styles.totalValue}>{formatCurrency(totalCost)}</Text>
        <View style={styles.totalFooter}>
          <MaterialCommunityIcons
            name="receipt-text-outline"
            size={17}
            color={colors.primaryDark}
          />
          <Text style={styles.totalDescription}>
            {totalRefuelings} abastecimentos no período
          </Text>
        </View>
      </View>

      <View style={styles.fuelReportCard}>
        <View style={styles.reportHeader}>
          <View style={styles.gasolineIcon}>
            <MaterialCommunityIcons
              name="gas-station"
              size={21}
              color={colors.primary}
            />
          </View>
          <Text style={styles.reportTitle}>Gasolina</Text>
        </View>

        <Text style={styles.reportValue}>
          {formatCurrency(data?.fuelReport.GASOLINA.totalCost ?? 0)}
        </Text>

        <View style={styles.reportDetails}>
          <View style={styles.reportDetail}>
            <Text style={styles.detailLabel}>Litros</Text>
            <Text style={styles.detailValue}>
              {data?.fuelReport.GASOLINA.totalLiters.toFixed(2) ?? "0.00"} L
            </Text>
          </View>

          <View style={styles.reportDetail}>
            <Text style={styles.detailLabel}>Abastecimentos</Text>
            <Text style={styles.detailValue}>
              {data?.fuelReport.GASOLINA.totalRefuelings ?? 0}
            </Text>
          </View>

          <View style={styles.reportDetail}>
            <Text style={styles.detailLabel}>Preço médio/L</Text>
            <Text style={styles.detailValue}>
              {formatCurrency(
                data?.fuelReport.GASOLINA.averagePricePerLiter ?? 0
              )}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.fuelReportCard}>
        <View style={styles.reportHeader}>
          <View style={styles.ethanolIcon}>
            <MaterialCommunityIcons
              name="leaf"
              size={21}
              color={colors.secondary}
            />
          </View>
          <Text style={styles.reportTitle}>Etanol</Text>
        </View>

        <Text style={styles.reportValue}>
          {formatCurrency(data?.fuelReport.ETANOL.totalCost ?? 0)}
        </Text>

        <View style={styles.reportDetails}>
          <View style={styles.reportDetail}>
            <Text style={styles.detailLabel}>Litros</Text>
            <Text style={styles.detailValue}>
              {data?.fuelReport.ETANOL.totalLiters.toFixed(2) ?? "0.00"} L
            </Text>
          </View>

          <View style={styles.reportDetail}>
            <Text style={styles.detailLabel}>Abastecimentos</Text>
            <Text style={styles.detailValue}>
              {data?.fuelReport.ETANOL.totalRefuelings ?? 0}
            </Text>
          </View>

          <View style={styles.reportDetail}>
            <Text style={styles.detailLabel}>Preço médio/L</Text>
            <Text style={styles.detailValue}>
              {formatCurrency(
                data?.fuelReport.ETANOL.averagePricePerLiter ?? 0
              )}
            </Text>
          </View>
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
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.title,
    fontWeight: "700",
    color: colors.primaryDark,
  },
  subtitle: {
    fontSize: typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  headingIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionTitle: {
    flex: 1,
    fontSize: typography.subtitle,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  sectionDescription: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 19,
    marginBottom: spacing.md,
  },
  filterContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  periodButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  periodButtonText: {
    fontSize: typography.caption,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  periodButtonTextActive: {
    color: colors.surface,
  },
  selectionContainer: {
    marginTop: spacing.lg,
  },
  filterLabel: {
    fontSize: typography.caption,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  monthOptions: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  monthButton: {
    minWidth: 48,
    alignItems: "center",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  monthButtonActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  monthButtonText: {
    fontSize: typography.caption,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  monthButtonTextActive: {
    color: colors.primaryDark,
  },
  yearSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xl,
  },
  yearButton: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  yearButtonDisabled: {
    opacity: 0.35,
  },
  yearButtonText: {
    fontSize: 24,
    fontWeight: "600",
    color: colors.primary,
  },
  selectedYear: {
    fontSize: typography.subtitle,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  periodDescription: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  periodDescriptionText: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  consumptionGrid: {
    flexDirection: "row",
    gap: spacing.md,
  },
  consumptionCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gasolineIcon: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  ethanolIcon: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.md,
    backgroundColor: "#CCFBF1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  cardLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  consumptionValue: {
    fontSize: typography.subtitle,
    fontWeight: "700",
    color: colors.primaryDark,
  },
  totalCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  totalLabel: {
    fontSize: typography.body,
    fontWeight: "600",
    color: colors.primaryDark,
  },
  totalValue: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.primaryDark,
    marginTop: spacing.sm,
  },
  totalFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  totalDescription: {
    fontSize: typography.caption,
    color: colors.primaryDark,
  },
  fuelReportCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  reportHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  reportTitle: {
    fontSize: typography.body,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  reportValue: {
    fontSize: typography.subtitle,
    fontWeight: "700",
    color: colors.primaryDark,
    marginTop: spacing.sm,
  },
  reportDetails: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  reportDetail: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: typography.caption,
    fontWeight: "600",
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
});
