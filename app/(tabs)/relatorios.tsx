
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

import { colors, spacing, borderRadius, typography, fontWeight, lineHeight } from "../../src/styles/theme";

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
        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="chart-box-outline"
            size={28}
            color={colors.surface}
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.title}>Relatórios</Text>
          <Text style={styles.subtitle}>
            Analise o consumo e os gastos com combustível.
          </Text>
        </View>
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
              size={23}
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
              size={23}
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
            color={colors.surface}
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
              size={23}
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
              size={23}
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
    marginBottom: spacing.xl,
    gap: spacing.md,
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.lg,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  headerText: {
    flex: 1,
  },

  title: {
    fontSize: typography.title,
    fontWeight: fontWeight.bold,
    color: colors.surface,
  },

  subtitle: {
    fontSize: typography.caption,
    color: colors.primaryLight,
    marginTop: spacing.xs,
    lineHeight: lineHeight.tight,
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
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  sectionDescription: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: lineHeight.normal,
    marginBottom: spacing.md,
  },
  filterContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },

  periodOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },

  periodButton: {
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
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
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
  },

  periodButtonTextActive: {
    color: colors.surface,
    fontWeight: fontWeight.bold,
  },
  selectionContainer: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  filterLabel: {
    fontSize: typography.caption,
    fontWeight: fontWeight.bold,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },

  monthOptions: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },

  monthButton: {
    minWidth: 52,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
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
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
  },

  monthButtonTextActive: {
    color: colors.primaryDark,
    fontWeight: fontWeight.bold,
  },

  yearSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xl,
    marginTop: spacing.xs,
  },

  yearButton: {
    width: 46,
    height: 46,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  yearButtonDisabled: {
    opacity: 0.35,
  },

  yearButtonText: {
    fontSize: typography.title,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },

  selectedYear: {
    minWidth: 72,
    textAlign: "center",
    fontSize: typography.subtitle,
    fontWeight: fontWeight.bold,
    color: colors.primaryDark,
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
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  gasolineIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },

  ethanolIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.secondaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },

  cardLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.sm,
  },

  consumptionValue: {
    fontSize: typography.subtitle,
    fontWeight: fontWeight.bold,
    color: colors.primaryDark,
  },
  totalCard: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },

  totalLabel: {
    fontSize: typography.body,
    fontWeight: fontWeight.semibold,
    color: colors.primaryLight,
  },

  totalValue: {
    fontSize: typography.highlight,
    fontWeight: fontWeight.bold,
    color: colors.surface,
    marginTop: spacing.sm,
    flexShrink: 1,
  },

  totalFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(233, 214, 214, 0.2)",
  },

  totalDescription: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.primaryLight,
  },
  fuelReportCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },

  reportHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },

  reportTitle: {
    fontSize: typography.subtitle,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },

  reportValue: {
    fontSize: typography.value,
    fontWeight: fontWeight.bold,
    color: colors.primaryDark,
    marginTop: spacing.md,
  },

  reportDetails: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },

  reportDetail: {
    flex: 1,
  },

  detailLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
  },

  detailValue: {
    fontSize: typography.caption,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
});
