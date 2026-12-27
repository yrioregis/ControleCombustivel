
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

import { getRefuelings } from "../../src/services/refuelingService";
import type { Refueling } from "../../src/types/refueling";

export default function HistoricoScreen() {
  const [refuelings, setRefuelings] = useState<Refueling[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRefuelings = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getRefuelings();
      setRefuelings(data);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRefuelings();
    }, [loadRefuelings])
  );

  function formatCurrency(value: number) {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatDate(value: string) {
    const [year, month, day] = value.split("-");
    return `${day}/${month}/${year}`;
  }

  if (loading && refuelings.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#14532D" />
        <Text style={styles.subtitle}>Carregando histórico...</Text>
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
          onRefresh={loadRefuelings}
          colors={["#14532D"]}
        />
      }
    >
      <Text style={styles.title}>Histórico</Text>
      <Text style={styles.subtitle}>
        Consulte todos os abastecimentos registrados.
      </Text>

      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Total de abastecimentos</Text>
        <Text style={styles.summaryValue}>{refuelings.length}</Text>
      </View>

      {refuelings.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>
            Nenhum abastecimento registrado
          </Text>
          <Text style={styles.emptyText}>
            Seus abastecimentos aparecerão aqui após serem cadastrados.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {refuelings.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.fuelType}>
                    {item.fuelType === "GASOLINA" ? "Gasolina" : "Etanol"}
                  </Text>
                  <Text style={styles.date}>
                    {formatDate(item.refuelingDate)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.tankBadge,
                    item.isFullTank
                      ? styles.fullTankBadge
                      : styles.partialTankBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.tankBadgeText,
                      item.isFullTank
                        ? styles.fullTankText
                        : styles.partialTankText,
                    ]}
                  >
                    {item.isFullTank ? "Tanque cheio" : "Parcial"}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.detailsGrid}>
                <View style={styles.detail}>
                  <Text style={styles.detailLabel}>Quilometragem</Text>
                  <Text style={styles.detailValue}>
                    {item.odometer.toLocaleString("pt-BR")} km
                  </Text>
                </View>

                <View style={styles.detail}>
                  <Text style={styles.detailLabel}>Quantidade</Text>
                  <Text style={styles.detailValue}>
                    {item.liters.toFixed(2)} L
                  </Text>
                </View>

                <View style={styles.detail}>
                  <Text style={styles.detailLabel}>Preço por litro</Text>
                  <Text style={styles.detailValue}>
                    {formatCurrency(item.pricePerLiter)}
                  </Text>
                </View>

                <View style={styles.detail}>
                  <Text style={styles.detailLabel}>Valor total</Text>
                  <Text style={styles.totalValue}>
                    {formatCurrency(item.totalCost)}
                  </Text>
                </View>
              </View>

              {item.notes ? (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesLabel}>Observações</Text>
                  <Text style={styles.notesText}>{item.notes}</Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )}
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
    paddingTop: 28,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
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
    marginBottom: 20,
  },
  summary: {
    backgroundColor: "#DCFCE7",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 13,
    color: "#166534",
  },
  summaryValue: {
    fontSize: 26,
    fontWeight: "700",
    color: "#14532D",
    marginTop: 4,
  },
  list: {
    gap: 14,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fuelType: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1E293B",
  },
  date: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },
  tankBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  fullTankBadge: {
    backgroundColor: "#DCFCE7",
  },
  partialTankBadge: {
    backgroundColor: "#FEF3C7",
  },
  tankBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  fullTankText: {
    color: "#166534",
  },
  partialTankText: {
    color: "#92400E",
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 14,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 16,
  },
  detail: {
    width: "50%",
  },
  detailLabel: {
    fontSize: 12,
    color: "#64748B",
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginTop: 4,
  },
  totalValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#14532D",
    marginTop: 4,
  },
  notesContainer: {
    marginTop: 14,
    padding: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  notesText: {
    fontSize: 13,
    color: "#334155",
    marginTop: 4,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
});
