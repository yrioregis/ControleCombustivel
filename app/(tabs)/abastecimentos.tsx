
import { useEffect, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { getVehicle } from "../../src/services/vehicleService";
import { createRefueling, getRefuelings } from "../../src/services/refuelingService";
import { validateRefueling } from "../../src/utils/refuelingValidation";
import type { FuelType } from "../../src/types/refueling";

import { colors, spacing, borderRadius, typography, fontWeight, lineHeight } from "../../src/styles/theme";

function getCurrentDate() {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

function getDateFromDisplay(value: string): Date {
  const parsedDate = parseDate(value);

  if (!parsedDate) {
    return new Date();
  }

  const [year, month, day] = parsedDate.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function parseDate(value: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);

  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseNumber(value: string): number {
  return Number(value.replace(",", "."));
}

export default function AbastecimentosScreen() {
  const [vehicleId, setVehicleId] = useState<number | null>(null);
  const [lastOdometer, setLastOdometer] = useState<number | null>(null);
  const [lastOdometerDate, setLastOdometerDate] = useState<string | null>(null);

  const [odometer, setOdometer] = useState("");
  const [fuelType, setFuelType] = useState<FuelType>("GASOLINA");
  const [liters, setLiters] = useState("");
  const [pricePerLiter, setPricePerLiter] = useState("");
  const [isFullTank, setIsFullTank] = useState(false);
  const [refuelingDate, setRefuelingDate] = useState(getCurrentDate());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [vehicle, refuelings] = await Promise.all([
          getVehicle(),
          getRefuelings(),
        ]);

        setVehicleId(vehicle?.id ?? null);

        const latestRefueling = refuelings[0] ?? null;
        setLastOdometer(latestRefueling?.odometer ?? null);
        setLastOdometerDate(latestRefueling?.refuelingDate ?? null);

      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        Alert.alert("Erro", "Não foi possível carregar os dados iniciais.");
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  const totalCost = parseNumber(liters) * parseNumber(pricePerLiter);

  async function handleSave() {
    if (vehicleId === null) {
      Alert.alert("Atenção", "Nenhum veículo cadastrado foi encontrado.");
      return;
    }

    const currentOdometer = parseNumber(odometer);
    const quantity = parseNumber(liters);
    const price = parseNumber(pricePerLiter);
    const normalizedDate = parseDate(refuelingDate);

    if (
      lastOdometer !== null &&
      currentOdometer <= lastOdometer
    ) {
      Alert.alert(
        "Quilometragem inválida",
        `Informe uma quilometragem maior que ${lastOdometer.toLocaleString("pt-BR")} km.`
      );
      return;
    }

    if (!normalizedDate) {
      Alert.alert(
        "Atenção",
        "Informe uma data válida no formato DD/MM/AAAA."
      );
      return;
    }

    const validationError = validateRefueling({
      odometer: currentOdometer,
      fuelType,
      liters: quantity,
      pricePerLiter: price,
      isFullTank,
      refuelingDate: normalizedDate,
    });

    if (validationError) {
      Alert.alert("Atenção", validationError);
      return;
    }

    try {
      setSaving(true);

      await createRefueling({
        vehicleId,
        odometer: currentOdometer,
        fuelType,
        liters: quantity,
        pricePerLiter: price,
        isFullTank,
        notes: notes.trim() || undefined,
        refuelingDate: normalizedDate,
      });

      Alert.alert("Sucesso", "Abastecimento registrado.");

      setOdometer("");
      setLiters("");
      setPricePerLiter("");
      setIsFullTank(false);
      setRefuelingDate(getCurrentDate());
      setNotes("");
      setLastOdometer(currentOdometer);
      setLastOdometerDate(normalizedDate);
    } catch (error) {
      console.error("Erro ao salvar abastecimento:", error);
      Alert.alert("Erro", "Não foi possível registrar o abastecimento.");
    } finally {
      setSaving(false);
    }
  }

  const totalCostFormatted = totalCost.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando formulário...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons
              name="gas-station"
              size={28}
              color={colors.surface}
            />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.title}>Novo abastecimento</Text>
            <Text style={styles.subtitle}>
              Registre os dados do seu abastecimento.
            </Text>
          </View>
        </View>

        {lastOdometer !== null && (
          <View style={styles.lastOdometerCard}>
            <View style={styles.lastOdometerIcon}>
              <MaterialCommunityIcons
                name="speedometer"
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={styles.lastOdometerContent}>
              <Text style={styles.lastOdometerLabel}>
                Última quilometragem
              </Text>
              <Text style={styles.lastOdometerValue}>
                {lastOdometer.toLocaleString("pt-BR")} km
              </Text>
              {lastOdometerDate && (
                <Text style={styles.lastOdometerDate}>
                  Registrada em {(() => {
                    const [year, month, day] = lastOdometerDate.split("-");
                    return `${day}/${month}/${year}`;
                  })()}
                </Text>
              )}
            </View>
          </View>
        )}

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <MaterialCommunityIcons
                name="car-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <Text style={styles.sectionTitle}>Veículo e combustível</Text>
          </View>

          <Text style={styles.label}>Quilometragem atual (km)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: 25000"
            placeholderTextColor={colors.textSecondary}
            value={odometer}
            onChangeText={setOdometer}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Tipo de combustível</Text>
          <View style={styles.fuelOptions}>
            <TouchableOpacity
              style={[
                styles.fuelOption,
                fuelType === "GASOLINA" && styles.fuelOptionActive,
              ]}
              onPress={() => setFuelType("GASOLINA")}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons
                name="gas-station"
                size={20}
                color={
                  fuelType === "GASOLINA"
                    ? colors.primary
                    : colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.fuelOptionText,
                  fuelType === "GASOLINA" && styles.fuelOptionTextActive,
                ]}
              >
                Gasolina
              </Text>
              <View style={styles.fuelOptionIndicator}>
                {fuelType === "GASOLINA" && (
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={18}
                    color={colors.primary}
                  />
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.fuelOption,
                fuelType === "ETANOL" && styles.fuelOptionActive,
              ]}
              onPress={() => setFuelType("ETANOL")}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons
                name="leaf"
                size={20}
                color={
                  fuelType === "ETANOL"
                    ? colors.secondary
                    : colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.fuelOptionText,
                  fuelType === "ETANOL" && styles.fuelOptionTextActive,
                ]}
              >
                Etanol
              </Text>
              <View style={styles.fuelOptionIndicator}>
                {fuelType === "ETANOL" && (
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={18}
                    color={colors.secondary}
                  />
                )}
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <MaterialCommunityIcons
                name="cash-multiple"
                size={20}
                color={colors.primary}
              />
            </View>
            <Text style={styles.sectionTitle}>Detalhes do abastecimento</Text>
          </View>
          <Text style={styles.label}>Quantidade de litros</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: 40,5"
            placeholderTextColor={colors.textSecondary}
            value={liters}
            onChangeText={setLiters}
            keyboardType="decimal-pad"
          />

          <Text style={styles.label}>Preço por litro (R$)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: 5,89"
            placeholderTextColor={colors.textSecondary}
            value={pricePerLiter}
            onChangeText={setPricePerLiter}
            keyboardType="decimal-pad"
          />

          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Valor total</Text>

            <Text style={styles.totalValue}>
              {totalCostFormatted}
            </Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <MaterialCommunityIcons
                name="clipboard-text-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <Text style={styles.sectionTitle}>Informações adicionais</Text>
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchContent}>
              <Text style={styles.labelNoMargin}>Tanque cheio</Text>
              <Text style={styles.switchDescription}>
                Marque quando completar o tanque.
              </Text>
            </View>

            <Switch
              value={isFullTank}
              onValueChange={setIsFullTank}
              trackColor={{
                false: colors.disabled,
                true: colors.primaryLight,
              }}
              thumbColor={isFullTank ? colors.primary : colors.surface}
            />
          </View>

          <Text style={styles.label}>Data do abastecimento</Text>

          <TouchableOpacity
            style={styles.datePickerButton}
            onPress={() => setShowDatePicker(true)}
            accessibilityRole="button"
            accessibilityLabel={`Selecionar data do abastecimento. Data atual: ${refuelingDate}`}
          >
            <MaterialCommunityIcons
              name="calendar-month-outline"
              size={22}
              color={colors.primary}
            />

            <Text style={styles.datePickerText}>
              {refuelingDate}
            </Text>

            <MaterialCommunityIcons
              name="chevron-down"
              size={22}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={getDateFromDisplay(refuelingDate)}
              mode="date"
              display="calendar"
              onValueChange={(_event, selectedDate) => {
                setRefuelingDate(formatDate(selectedDate));
                setShowDatePicker(false);
              }}
              onDismiss={() => {
                setShowDatePicker(false);
              }}
            />
          )}

          <Text style={styles.label}>Observações (opcional)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Informações adicionais..."
            placeholderTextColor={colors.textSecondary}
            value={notes}
            onChangeText={setNotes}
            multiline
            maxLength={300}
          />
        </View>

        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <>
              <MaterialCommunityIcons
                name="check-circle-outline"
                size={21}
                color={colors.surface}
              />
              <Text style={styles.buttonText}>
                Registrar abastecimento
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  lastOdometerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },

  lastOdometerContent: {
    flex: 1,
  },

  lastOdometerLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: fontWeight.semibold,
  },

  lastOdometerValue: {
    fontSize: typography.subtitle,
    fontWeight: fontWeight.bold,
    color: colors.primaryDark,
    marginTop: spacing.xs,
  },
  lastOdometerIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  lastOdometerDate: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },

  sectionIcon: {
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
  label: {
    fontSize: typography.body,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  labelNoMargin: {
    fontSize: typography.body,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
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
  fuelOptions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  fuelOption: {
    flex: 1,
    minHeight: 58,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
  },

  fuelOptionIndicator: {
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  fuelOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
    borderWidth: 1.5,
  },
  fuelOptionText: {
    fontSize: typography.body,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
  },
  fuelOptionTextActive: {
    color: colors.primaryDark,
  },
  totalCard: {
    flexDirection: "column",
    alignItems: "flex-start",
    backgroundColor: colors.primary,
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    marginTop: spacing.xl,
    gap: spacing.sm,
  },

  totalLabel: {
    fontSize: typography.body,
    fontWeight: fontWeight.bold,
    color: colors.surface,
  },

  totalValue: {
    fontSize: typography.value,
    fontWeight: fontWeight.bold,
    color: colors.surface,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
  },

  switchContent: {
    flex: 1,
  },

  switchDescription: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  notesInput: {
    minHeight: 110,
    textAlignVertical: "top",
    paddingTop: spacing.md,
  },
  button: {
    minHeight: 58,
    flexDirection: "row",
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.surface,
    fontSize: typography.body,
    fontWeight: fontWeight.bold,
  },
  datePickerButton: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },

  datePickerText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.body,
    fontWeight: fontWeight.semibold,
  },
});
