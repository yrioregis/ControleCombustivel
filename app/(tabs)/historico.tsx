
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { deleteAllRefuelings, deleteRefueling, getRefuelings } from "../../src/services/refuelingService";
import type { Refueling } from "../../src/types/refueling";

import { colors, spacing, borderRadius, typography, fontWeight, lineHeight } from "../../src/styles/theme";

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

  function handleDeleteRefueling(item: Refueling) {
    Alert.alert(
      "Excluir abastecimento",
      `Deseja realmente excluir o abastecimento de ${formatDate(
        item.refuelingDate
      )}? Esta ação não poderá ser desfeita.`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteRefueling(item.id);
              await loadRefuelings();
            } catch (error) {
              console.error("Erro ao excluir abastecimento:", error);
              Alert.alert(
                "Erro",
                "Não foi possível excluir o abastecimento."
              );
            }
          },
        },
      ]
    );
  }

  function handleDeleteAllRefuelings() {
    Alert.alert(
      "Excluir todos os abastecimentos",
      "Todos os registros serão excluídos permanentemente. Essa ação também afetará os indicadores e relatórios. Deseja continuar?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir todos",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAllRefuelings();
              await loadRefuelings();
            } catch (error) {
              console.error("Erro ao excluir abastecimentos:", error);
              Alert.alert(
                "Erro",
                "Não foi possível excluir os abastecimentos."
              );
            }
          },
        },
      ]
    );
  }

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
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando histórico...</Text>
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
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="history"
            size={28}
            color={colors.surface}
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.title}>Histórico</Text>
          <Text style={styles.subtitle}>
            Consulte seus abastecimentos registrados.
          </Text>
        </View>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryIcon}>
          <MaterialCommunityIcons
            name="receipt-text-outline"
            size={24}
            color={colors.primary}
          />
        </View>

        <View style={styles.summaryContent}>
          <Text style={styles.summaryLabel}>
            Total de abastecimentos
          </Text>
          <Text style={styles.summaryValue}>
            {refuelings.length}
          </Text>
        </View>

        <MaterialCommunityIcons
          name="history"
          size={28}
          color={colors.primary}
        />
      </View>

      {refuelings.length > 0 && (
        <TouchableOpacity
          style={styles.deleteAllButton}
          onPress={handleDeleteAllRefuelings}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="delete-sweep-outline"
            size={20}
            color={colors.error}
          />
          <Text style={styles.deleteAllButtonText}>
            Excluir todos os abastecimentos
          </Text>
        </TouchableOpacity>
      )}

      {refuelings.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <MaterialCommunityIcons
              name="gas-station-outline"
              size={36}
              color={colors.primary}
            />
          </View>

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
                <View style={styles.fuelHeader}>
                  <View
                    style={[
                      styles.fuelIcon,
                      item.fuelType === "GASOLINA"
                        ? styles.gasolineIcon
                        : styles.ethanolIcon,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={
                        item.fuelType === "GASOLINA"
                          ? "gas-station"
                          : "leaf"
                      }
                      size={21}
                      color={
                        item.fuelType === "GASOLINA"
                          ? colors.primary
                          : colors.secondary
                      }
                    />
                  </View>

                  <View style={styles.fuelInfo}>
                    <Text style={styles.fuelType}>
                      {item.fuelType === "GASOLINA"
                        ? "Gasolina"
                        : "Etanol"}
                    </Text>
                    <Text style={styles.date}>
                      {formatDate(item.refuelingDate)}
                    </Text>
                  </View>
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
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => handleDeleteRefueling(item)}
                      activeOpacity={0.7}
                    >
                      <MaterialCommunityIcons
                        name="delete-outline"
                        size={20}
                        color={colors.error}
                      />
                    </TouchableOpacity>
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
                  <View style={styles.notesHeading}>
                    <MaterialCommunityIcons
                      name="note-text-outline"
                      size={16}
                      color={colors.textSecondary}
                    />
                    <Text style={styles.notesLabel}>Observações</Text>
                  </View>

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
    width: 52,
    height: 52,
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
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },

  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  summaryContent: {
    flex: 1,
  },

  summaryLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: fontWeight.semibold,
  },

  summaryValue: {
    fontSize: typography.value,
    fontWeight: fontWeight.bold,
    color: colors.primaryDark,
    marginTop: spacing.xs,
  },
  list: {
    gap: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  fuelHeader: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: spacing.md,
  },

  deleteButton: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.errorLight,
    alignItems: "center",
    justifyContent: "center",
  },

  deleteAllButton: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: borderRadius.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },

  deleteAllButtonText: {
    color: colors.error,
    fontSize: typography.buttonLarge,
    fontWeight: fontWeight.bold,
  },

  fuelIcon: {
    width: 46,
    height: 46,
    borderRadius: borderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
  },

  fuelInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  gasolineIcon: {
    backgroundColor: colors.primaryLight,
  },
  ethanolIcon: {
    backgroundColor: colors.secondaryLight,
  },
  fuelType: {
    fontSize: typography.body,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  date: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  tankBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  fullTankBadge: {
    backgroundColor: colors.successLight,
  },
  partialTankBadge: {
    backgroundColor: colors.warningLight,
  },
  tankBadgeText: {
    fontSize: typography.caption,
    fontWeight: fontWeight.semibold,
  },
  fullTankText: {
    color: colors.successDark,
  },
  partialTankText: {
    color: colors.warningDark,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: spacing.xl,
    columnGap: spacing.sm,
  },

  detail: {
    width: "48%",
  },

  detailLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: fontWeight.medium,
  },

  detailValue: {
    fontSize: typography.body,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },

  totalValue: {
    fontSize: typography.subtitle,
    fontWeight: fontWeight.bold,
    color: colors.primaryDark,
    marginTop: spacing.xs,
  },
  notesContainer: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  notesHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },

  notesLabel: {
    fontSize: typography.caption,
    fontWeight: fontWeight.bold,
    color: colors.textSecondary,
  },

  notesText: {
    fontSize: typography.body,
    color: colors.textPrimary,
    marginTop: spacing.md,
    lineHeight: 21,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    padding: spacing.xxl,
    borderRadius: borderRadius.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },

  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.xl,
  },

  emptyTitle: {
    fontSize: typography.subtitle,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    textAlign: "center",
  },

  emptyText: {
    fontSize: typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.md,
    lineHeight: lineHeight.relaxed,
  },
});
