
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import {
  createVehicle,
  deleteVehicle,
  getVehicle,
  updateVehicle,
} from "../src/services/vehicleService";
import { validateVehicle } from "../src/utils/vehicleValidation";
import type { Vehicle } from "../src/types/vehicle";
import {
  colors,
  spacing,
  borderRadius,
  typography,
} from "../src/styles/theme";

export default function VehicleScreen() {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [name, setName] = useState("");
  const [fuelTankCapacity, setFuelTankCapacity] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const isEditing = vehicle !== null;

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadVehicle() {
        try {
          setLoading(true);

          const registeredVehicle = await getVehicle();

          if (!active) {
            return;
          }

          setVehicle(registeredVehicle);
          setName(registeredVehicle?.name ?? "");
          setFuelTankCapacity(
            registeredVehicle
              ? String(registeredVehicle.fuelTankCapacity)
              : ""
          );
        } catch (error) {
          console.error("Erro ao carregar veículo:", error);
          Alert.alert("Erro", "Não foi possível carregar os dados do veículo.");
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadVehicle();

      return () => {
        active = false;
      };
    }, [])
  );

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
      setSaving(true);

      if (vehicle) {
        const updated = await updateVehicle(
          vehicle.id,
          name.trim(),
          capacity
        );

        if (!updated) {
          Alert.alert("Atenção", "O veículo não foi encontrado.");
          return;
        }

        setVehicle({
          ...vehicle,
          name: name.trim(),
          fuelTankCapacity: capacity,
        });

        Alert.alert("Sucesso", "Dados do veículo atualizados.");
      } else {
        await createVehicle(name.trim(), capacity);

        if (Platform.OS === "web") {
          router.replace("/(tabs)");
        } else {
          Alert.alert("Sucesso", "Veículo cadastrado com sucesso.", [
            {
              text: "Continuar",
              onPress: () => router.replace("/(tabs)"),
            },
          ]);
        }
      }
    } catch (error) {
      console.error("Erro ao salvar veículo:", error);
      Alert.alert("Erro", "Não foi possível salvar os dados do veículo.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
  if (!vehicle) {
    return;
  }

  Alert.alert(
    "Excluir veículo",
    "Tem certeza de que deseja excluir este veículo? Todos os abastecimentos vinculados também serão excluídos permanentemente. Essa ação não poderá ser desfeita.",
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
            setSaving(true);

            const deleted = await deleteVehicle(vehicle.id);

            if (!deleted) {
              Alert.alert("Atenção", "O veículo não foi encontrado.");
              return;
            }

            setVehicle(null);
            setName("");
            setFuelTankCapacity("");

            Alert.alert(
              "Sucesso",
              "Veículo e abastecimentos vinculados excluídos."
            );
          } catch (error) {
            console.error("Erro ao excluir veículo:", error);
            Alert.alert("Erro", "Não foi possível excluir o veículo.");
          } finally {
            setSaving(false);
          }
        },
      },
    ]
  );
}

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando veículo...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.header}>
        {isEditing && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={22}
              color={colors.surface}
            />
          </TouchableOpacity>
        )}

        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons
              name="car-cog"
              size={32}
              color={colors.surface}
            />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.title}>
              {isEditing ? "Meu veículo" : "Cadastre seu veículo"}
            </Text>

            <Text style={styles.subtitle}>
              {isEditing
                ? "Consulte e atualize as informações do seu veículo."
                : "Cadastre seu veículo para acompanhar consumo, autonomia e gastos."}
            </Text>
          </View>
        </View>
      </View>

        {isEditing && (
          <View style={styles.vehicleCard}>
            <View style={styles.vehicleCardIcon}>
              <MaterialCommunityIcons
                name="car"
                size={28}
                color={colors.primary}
              />
            </View>

            <View style={styles.vehicleCardInfo}>
              <Text style={styles.vehicleCardLabel}>VEÍCULO CADASTRADO</Text>
              <Text style={styles.vehicleCardName}>{vehicle.name}</Text>
              <Text style={styles.vehicleCardCapacity}>
                Tanque de {vehicle.fuelTankCapacity} litros
              </Text>
            </View>

            <MaterialCommunityIcons
              name="check-circle"
              size={22}
              color={colors.success}
            />
          </View>
        )}

        <View style={styles.formCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons
              name="car-info"
              size={21}
              color={colors.primary}
            />
            <Text style={styles.sectionTitle}>Informações do veículo</Text>
          </View>

          <Text style={styles.label}>Nome do veículo</Text>

          <TextInput
            style={styles.input}
            placeholder="Ex.: Meu carro"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={setName}
            maxLength={60}
          />

          <Text style={styles.label}>Capacidade do tanque</Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.capacityInput}
              placeholder="Ex.: 50"
              placeholderTextColor={colors.textSecondary}
              value={fuelTankCapacity}
              onChangeText={setFuelTankCapacity}
              keyboardType="decimal-pad"
            />
            <Text style={styles.inputSuffix}>litros</Text>
          </View>

          <View style={styles.helperContainer}>
            <MaterialCommunityIcons
              name="information-outline"
              size={16}
              color={colors.textSecondary}
            />
            <Text style={styles.helperText}>
              Informe a capacidade total do tanque de combustível.
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.button, saving && styles.buttonDisabled]}
            onPress={handleSave}
            activeOpacity={0.8}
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
                <Text style={styles.buttonText}>
                  {isEditing ? "Salvar alterações" : "Salvar veículo"}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {isEditing && (
          <View style={styles.warningContainer}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={20}
              color={colors.secondary}
            />
            <Text style={styles.warningText}>
              Seus registros de abastecimento permanecem vinculados ao veículo
              quando você atualiza essas informações.
            </Text>
          </View>
        )}

        {isEditing && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            activeOpacity={0.8}
            disabled={saving}
          >
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={20}
              color={colors.error}
            />
            <Text style={styles.deleteButtonText}>
              Excluir veículo
            </Text>
          </TouchableOpacity>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 60,
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: spacing.md,
    color: colors.textSecondary,
    fontSize: typography.body,
  },
  header: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },

  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },

  backButton: {
    alignSelf: "flex-start",
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },

  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
  },

  title: {
    fontSize: typography.title,
    fontWeight: "700",
    color: colors.surface,
  },

  subtitle: {
    fontSize: typography.body,
    color: "#E3F1FC",
    lineHeight: 21,
    marginTop: spacing.xs,
  },
  vehicleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  vehicleCardIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  vehicleCardInfo: {
    flex: 1,
  },
  vehicleCardLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.textSecondary,
    letterSpacing: 0.7,
  },
  vehicleCardName: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.textPrimary,
    marginTop: 3,
  },
  vehicleCardCapacity: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: 3,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  sectionTitle: {
    fontSize: typography.subtitle,
    fontWeight: "700",
    color: colors.textPrimary,
    marginLeft: spacing.sm,
  },

  label: {
    fontSize: typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },

  inputContainer: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
  },
  capacityInput: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: colors.textPrimary,
  },
  inputSuffix: {
    fontSize: typography.body,
    color: colors.textSecondary,
  },
  helperContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: spacing.sm,
  },
  helperText: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
    lineHeight: 17,
  },
  button: {
    height: 54,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xl,
    gap: spacing.sm,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },

  warningContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: "#C5DFF3",
  },

  warningText: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.textPrimary,
    marginLeft: spacing.sm,
    lineHeight: 19,
  },

  deleteButton: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: borderRadius.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },

  deleteButtonText: {
    color: colors.error,
    fontSize: 15,
    fontWeight: "700",
  },
});
