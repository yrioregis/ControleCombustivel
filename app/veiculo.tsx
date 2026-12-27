import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";

import { createVehicle } from "../src/services/vehicleService";
import { validateVehicle } from "../src/utils/vehicleValidation";

export default function VehicleScreen() {
  const [name, setName] = useState("");
  const [fuelTankCapacity, setFuelTankCapacity] = useState("");

  async function handleSave() {
    const capacity = Number(fuelTankCapacity.replace(",", "."));

    const validationError = validateVehicle({
      name,
      fuelTankCapacity: capacity,
    });

    if (validationError) {
      Alert.alert("Atenção", validationError);
      return;
    }

    try {
      await createVehicle(name.trim(), capacity);

      Alert.alert("Sucesso", "Veículo cadastrado com sucesso.", [
        {
          text: "Continuar",
          onPress: () => router.replace("/(tabs)"),
        },
      ]);
    } catch (error) {
      console.error("Erro ao cadastrar veículo:", error);
      Alert.alert("Erro", "Não foi possível cadastrar o veículo.");
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Cadastre seu veículo</Text>

        <Text style={styles.subtitle}>
          Informe os dados do veículo para começar a acompanhar seu consumo.
        </Text>

        <Text style={styles.label}>Nome do veículo</Text>

        <TextInput
          style={styles.input}
          placeholder="Ex.: Meu carro"
          value={name}
          onChangeText={setName}
          maxLength={60}
        />

        <Text style={styles.label}>Capacidade do tanque (litros)</Text>

        <TextInput
          style={styles.input}
          placeholder="Ex.: 50"
          value={fuelTankCapacity}
          onChangeText={setFuelTankCapacity}
          keyboardType="decimal-pad"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Salvar veículo</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#14532D",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
    marginBottom: 32,
    lineHeight: 21,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
  },
  button: {
    height: 52,
    backgroundColor: "#14532D",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 32,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});