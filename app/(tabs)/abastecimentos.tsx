
import { useEffect, useState } from "react";
import {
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

import { getVehicle } from "../../src/services/vehicleService";
import {
  createRefueling,
  getRefuelings,
} from "../../src/services/refuelingService";
import { validateRefueling } from "../../src/utils/refuelingValidation";
import type { FuelType } from "../../src/types/refueling";

function getCurrentDate() {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

function parseDate(value: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);

  if (!match) {
    return null;
  }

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

  const [odometer, setOdometer] = useState("");
  const [fuelType, setFuelType] = useState<FuelType>("GASOLINA");
  const [liters, setLiters] = useState("");
  const [pricePerLiter, setPricePerLiter] = useState("");
  const [isFullTank, setIsFullTank] = useState(false);
  const [refuelingDate, setRefuelingDate] = useState(getCurrentDate());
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

        const latest = refuelings.reduce<number | null>(
          (current, item) =>
            current === null || item.odometer > current
              ? item.odometer
              : current,
          null
        );

        setLastOdometer(latest);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        Alert.alert("Erro", "Não foi possível carregar os dados iniciais.");
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  const totalCost =
    parseNumber(liters) * parseNumber(pricePerLiter);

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
      Alert.alert("Atenção", "Informe uma data válida no formato DD/MM/AAAA.");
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
        <Text style={styles.subtitle}>Carregando formulário...</Text>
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
        <Text style={styles.title}>Novo abastecimento</Text>

        <Text style={styles.subtitle}>
          Informe os dados para registrar seu abastecimento.
        </Text>

        {lastOdometer !== null && (
          <Text style={styles.lastOdometer}>
            Última quilometragem: {lastOdometer.toLocaleString("pt-BR")} km
          </Text>
        )}

        <Text style={styles.label}>Quilometragem atual (km)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: 25000"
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
          >
            <Text
              style={[
                styles.fuelOptionText,
                fuelType === "GASOLINA" && styles.fuelOptionTextActive,
              ]}
            >
              Gasolina
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.fuelOption,
              fuelType === "ETANOL" && styles.fuelOptionActive,
            ]}
            onPress={() => setFuelType("ETANOL")}
          >
            <Text
              style={[
                styles.fuelOptionText,
                fuelType === "ETANOL" && styles.fuelOptionTextActive,
              ]}
            >
              Etanol
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Quantidade de litros</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: 40,5"
          value={liters}
          onChangeText={setLiters}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Preço por litro (R$)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: 5,89"
          value={pricePerLiter}
          onChangeText={setPricePerLiter}
          keyboardType="decimal-pad"
        />

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Valor total</Text>
          <Text style={styles.totalValue}>{totalCostFormatted}</Text>
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchContent}>
            <Text style={styles.label}>Tanque cheio</Text>
            <Text style={styles.switchDescription}>
              Marque quando completar o tanque.
            </Text>
          </View>

          <Switch
            value={isFullTank}
            onValueChange={setIsFullTank}
            trackColor={{ false: "#CBD5E1", true: "#86EFAC" }}
            thumbColor={isFullTank ? "#14532D" : "#F8FAFC"}
          />
        </View>

        <Text style={styles.label}>Data do abastecimento</Text>
        <TextInput
          style={styles.input}
          placeholder="DD/MM/AAAA"
          value={refuelingDate}
          onChangeText={setRefuelingDate}
          keyboardType="numeric"
          maxLength={10}
        />

        <Text style={styles.label}>Observações (opcional)</Text>
        <TextInput
          style={[styles.input, styles.notesInput]}
          placeholder="Informações adicionais..."
          value={notes}
          onChangeText={setNotes}
          multiline
          maxLength={300}
        />

        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>
            {saving ? "Salvando..." : "Registrar abastecimento"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  lastOdometer: {
    fontSize: 13,
    color: "#166534",
    backgroundColor: "#DCFCE7",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
    color: "#1E293B",
  },
  fuelOptions: {
    flexDirection: "row",
    gap: 12,
  },
  fuelOption: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  fuelOptionActive: {
    borderColor: "#14532D",
    backgroundColor: "#DCFCE7",
  },
  fuelOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  fuelOptionTextActive: {
    color: "#14532D",
  },
  totalCard: {
    backgroundColor: "#DCFCE7",
    padding: 16,
    borderRadius: 10,
    marginTop: 20,
  },
  totalLabel: {
    fontSize: 13,
    color: "#166534",
  },
  totalValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#14532D",
    marginTop: 4,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  switchContent: {
    flex: 1,
  },
  switchDescription: {
    fontSize: 12,
    color: "#64748B",
  },
  notesInput: {
    minHeight: 90,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  button: {
    height: 54,
    backgroundColor: "#14532D",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
