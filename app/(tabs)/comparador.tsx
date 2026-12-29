
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { getFuelPrices, saveFuelPrices } from "../../src/services/fuelPriceService";
import { calculateFuelComparison } from "../../src/services/fuelComparisonService";
import type { FuelPrices } from "../../src/types/fuelPrice";

import { colors, spacing, borderRadius, typography, fontWeight, lineHeight } from "../../src/styles/theme";

export default function ComparadorScreen() {
  const [prices, setPrices] = useState<FuelPrices | null>(null);
  const [loading, setLoading] = useState(true);
  const [gasolinePrice, setGasolinePrice] = useState("");
  const [ethanolPrice, setEthanolPrice] = useState("");
  const [saving, setSaving] = useState(false);

  const loadPrices = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getFuelPrices();
      setPrices(result);
      setGasolinePrice(
        result ? result.gasolinePrice.toFixed(2).replace(".", ",") : ""
        );

        setEthanolPrice(
        result ? result.ethanolPrice.toFixed(2).replace(".", ",") : ""
        );
    } catch (error) {
      console.error("Erro ao carregar preços:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  function parsePrice(value: string): number {
  return Number(value.trim().replace(",", "."));
}

async function handleSavePrices() {
  const gasoline = parsePrice(gasolinePrice);
  const ethanol = parsePrice(ethanolPrice);

  if (
    !gasolinePrice.trim() ||
    !ethanolPrice.trim() ||
    !Number.isFinite(gasoline) ||
    !Number.isFinite(ethanol) ||
    gasoline <= 0 ||
    ethanol <= 0
  ) {
    Alert.alert(
      "Preços inválidos",
      "Informe valores válidos e maiores que zero para os dois combustíveis."
    );
    return;
  }

  try {
    setSaving(true);
    Keyboard.dismiss();

    await saveFuelPrices({
      gasolinePrice: gasoline,
      ethanolPrice: ethanol,
    });

    const updatedPrices = await getFuelPrices();

    setPrices(updatedPrices);

    Alert.alert(
      "Preços atualizados",
      "Os preços dos combustíveis foram salvos com sucesso."
    );
  } catch (error) {
    console.error("Erro ao salvar preços:", error);

    Alert.alert(
      "Erro",
      "Não foi possível salvar os preços dos combustíveis."
    );
  } finally {
    setSaving(false);
  }
}

  useFocusEffect(
    useCallback(() => {
      loadPrices();
    }, [loadPrices])
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="scale-balance"
            size={28}
            color={colors.surface}
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.title}>Comparador</Text>
          <Text style={styles.subtitle}>
            Descubra qual combustível oferece melhor custo-benefício.
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>
            Carregando preços...
          </Text>
        </View>
      ) : (
        <>
            <View style={styles.sectionCard}>
                <View style={styles.sectionHeading}>
                    <View style={styles.headingIcon}>
                    <MaterialCommunityIcons
                        name="currency-brl"
                        size={20}
                        color={colors.primary}
                    />
                    </View>

                    <Text style={styles.sectionTitle}>
                    Preços dos combustíveis
                    </Text>
                </View>

                <Text style={styles.inputLabel}>Gasolina (R$/litro)</Text>

                <TextInput
                    style={styles.input}
                    value={gasolinePrice}
                    onChangeText={setGasolinePrice}
                    placeholder="Ex.: 5,89"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="decimal-pad"
                />

                <Text style={styles.inputLabel}>Etanol (R$/litro)</Text>

                <TextInput
                    style={styles.input}
                    value={ethanolPrice}
                    onChangeText={setEthanolPrice}
                    placeholder="Ex.: 3,89"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="decimal-pad"
                />

                <Pressable
                    style={[
                    styles.saveButton,
                    saving && styles.saveButtonDisabled,
                    ]}
                    onPress={handleSavePrices}
                    disabled={saving}
                    >
                    {saving ? (
                    <ActivityIndicator color={colors.surface} />
                    ) : (
                    <>
                        <MaterialCommunityIcons
                        name="content-save-outline"
                        size={20}
                        color={colors.surface}
                        />
                        <Text style={styles.saveButtonText}>
                        Salvar preços
                        </Text>
                    </>
                    )}
                </Pressable>
            </View>

            {prices && (
                <>
                <View style={styles.sectionCard}>
                    <View style={styles.sectionHeading}>
                        <View style={styles.headingIcon}>
                            <MaterialCommunityIcons
                            name="scale-balance"
                            size={20}
                            color={colors.primary}
                            />
                        </View>

                        <Text style={styles.sectionTitle}>
                            Resultado da comparação
                        </Text>
                    </View>

                    {(() => {
                    const comparison = calculateFuelComparison(prices);
                    const ethanolIsBetter = comparison.advantageousFuel === "ETANOL";

                    return (
                        <View style={styles.resultCard}>
                        <Text style={styles.resultLabel}>
                            Combustível mais vantajoso
                        </Text>

                        <Text style={styles.resultFuel}>
                            {ethanolIsBetter ? "Etanol" : "Gasolina"}
                        </Text>

                        <Text style={styles.resultRatio}>
                            Relação de preços: {comparison.ratio.toFixed(2)}%
                        </Text>

                        <Text style={styles.resultDescription}>
                            {ethanolIsBetter
                            ? "O preço do etanol está dentro da referência de 70% em relação à gasolina."
                            : "O preço da gasolina apresenta melhor custo-benefício pela referência de 70%."}
                        </Text>
                        </View>
                    );
                    })()}
                </View>
            </>
            )}
            {prices && (
            <View style={styles.updatedCard}>
                <MaterialCommunityIcons
                name="clock-outline"
                size={18}
                color={colors.textSecondary}
                />

                <Text style={styles.updatedText}>
                Última atualização:{" "}
                {new Date(prices.updatedAt).toLocaleString("pt-BR")}
                </Text>
            </View>
            )}
        </>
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
  loadingContainer: {
    padding: spacing.xxxl,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  headingIcon: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionTitle: {
    flex: 1,
    fontSize: typography.body,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
  },
  emptyText: {
    fontSize: typography.body,
    color: colors.textSecondary,
    lineHeight: lineHeight.relaxed,
  },
  inputLabel: {
  fontSize: typography.body,
  fontWeight: fontWeight.semibold,
  color: colors.textPrimary,
  marginBottom: spacing.sm,
  marginTop: spacing.md,
},

input: {
  minHeight: 52,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: borderRadius.md,
  paddingHorizontal: spacing.lg,
  fontSize: typography.body,
  backgroundColor: colors.background,
  color: colors.textPrimary,
},

saveButton: {
  minHeight: 52,
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: colors.primary,
  borderRadius: borderRadius.md,
  gap: spacing.sm,
  marginTop: spacing.xl,
},

saveButtonDisabled: {
  opacity: 0.6,
},

saveButtonText: {
  fontSize: typography.body,
  fontWeight: fontWeight.bold,
  color: colors.surface,
},

resultCard: {
  backgroundColor: colors.primary,
  borderRadius: borderRadius.xl,
  padding: spacing.xl,
},

resultLabel: {
  fontSize: typography.caption,
  color: colors.primaryLight,
  fontWeight: fontWeight.semibold,
},

resultFuel: {
  fontSize: typography.highlight,
  fontWeight: fontWeight.bold,
  color: colors.surface,
  marginTop: spacing.sm,
},

resultRatio: {
  fontSize: typography.body,
  fontWeight: fontWeight.semibold,
  color: colors.surface,
  marginTop: spacing.md,
},

resultDescription: {
  fontSize: typography.caption,
  color: colors.primaryLight,
  lineHeight: lineHeight.normal,
  marginTop: spacing.md,
},

updatedCard: {
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.sm,
  marginTop: spacing.lg,
},

updatedText: {
  flex: 1,
  fontSize: typography.caption,
  color: colors.textSecondary,
},
});
