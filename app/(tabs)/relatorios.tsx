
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

import { getFuelReport } from "../../src/services/fuelReportService";
import { getConsumptionByFuel } from "../../src/services/consumptionByFuelService";

import type {
  FuelReport,
  FuelReportFilter,
} from "../../src/services/fuelReportService";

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

  if (loading && !data) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#14532D" />
        <Text style={styles.subtitle}>Carregando relatórios...</Text>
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
          colors={["#14532D"]}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Relatórios</Text>
        <Text style={styles.subtitle}>
          Analise o consumo e os gastos com combustível.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Período do relatório</Text>

      <View style={styles.filterContainer}>
        <View style={styles.periodOptions}>
          <Pressable
            style={[
              styles.periodButton,
              period === "ALL" && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod("ALL")}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === "ALL" && styles.periodButtonTextActive,
              ]}
            >
              Todo o período
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.periodButton,
              period === "CURRENT_MONTH" && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod("CURRENT_MONTH")}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === "CURRENT_MONTH" && styles.periodButtonTextActive,
              ]}
            >
              Mês atual
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.periodButton,
              period === "MONTH" && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod("MONTH")}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === "MONTH" && styles.periodButtonTextActive,
              ]}
            >
              Mês específico
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.periodButton,
              period === "YEAR" && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod("YEAR")}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === "YEAR" && styles.periodButtonTextActive,
              ]}
            >
              Ano específico
            </Text>
          </Pressable>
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

        <Text style={styles.periodDescription}>
          {getPeriodDescription()}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Consumo médio histórico</Text>

      <Text style={styles.sectionDescription}>
        Calculado com base nos intervalos válidos de tanque cheio,
        independentemente do período selecionado.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Gasolina</Text>
        <Text style={styles.cardValue}>
          {formatConsumption(data?.gasolineConsumption ?? null)}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Etanol</Text>
        <Text style={styles.cardValue}>
          {formatConsumption(data?.ethanolConsumption ?? null)}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Gastos e abastecimentos</Text>

      <Text style={styles.sectionDescription}>
        {getPeriodDescription()}
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Total gasto com gasolina</Text>
        <Text style={styles.cardValue}>
          {formatCurrency(data?.fuelReport.GASOLINA.totalCost ?? 0)}
        </Text>
        <Text style={styles.detail}>
          {data?.fuelReport.GASOLINA.totalLiters.toFixed(2) ?? "0.00"} litros
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Total gasto com etanol</Text>
        <Text style={styles.cardValue}>
          {formatCurrency(data?.fuelReport.ETANOL.totalCost ?? 0)}
        </Text>
        <Text style={styles.detail}>
          {data?.fuelReport.ETANOL.totalLiters.toFixed(2) ?? "0.00"} litros
        </Text>
      </View>

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Gasto total</Text>
        <Text style={styles.totalValue}>
          {formatCurrency(totalCost)}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Resumo por combustível</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Gasolina</Text>
        <Text style={styles.detail}>
          {data?.fuelReport.GASOLINA.totalRefuelings ?? 0} abastecimentos
        </Text>
        <Text style={styles.detail}>
          Preço médio:{" "}
          {formatCurrency(
            data?.fuelReport.GASOLINA.averagePricePerLiter ?? 0
          )}/L
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Etanol</Text>
        <Text style={styles.detail}>
          {data?.fuelReport.ETANOL.totalRefuelings ?? 0} abastecimentos
        </Text>
        <Text style={styles.detail}>
          Preço médio:{" "}
          {formatCurrency(
            data?.fuelReport.ETANOL.averagePricePerLiter ?? 0
          )}/L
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
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#14532D",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 14,
    marginTop: 12,
  },
  sectionDescription: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 19,
    marginBottom: 12,
  },
  filterContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  periodOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  periodButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  periodButtonActive: {
    backgroundColor: "#14532D",
    borderColor: "#14532D",
  },
  periodButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  periodButtonTextActive: {
    color: "#FFFFFF",
  },
  selectionContainer: {
    marginTop: 20,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 10,
  },
  monthOptions: {
    gap: 8,
    paddingBottom: 8,
  },
  monthButton: {
    minWidth: 48,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  monthButtonActive: {
    backgroundColor: "#DCFCE7",
    borderColor: "#14532D",
  },
  monthButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  monthButtonTextActive: {
    color: "#14532D",
  },
  yearSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  yearButton: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  yearButtonDisabled: {
    opacity: 0.35,
  },
  yearButtonText: {
    fontSize: 24,
    fontWeight: "600",
    color: "#14532D",
  },
  selectedYear: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E293B",
  },
  periodDescription: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardLabel: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#14532D",
  },
  detail: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 6,
  },
  totalCard: {
    backgroundColor: "#DCFCE7",
    borderRadius: 12,
    padding: 18,
    marginTop: 8,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 13,
    color: "#166534",
    marginBottom: 8,
  },
  totalValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#14532D",
  },
});
