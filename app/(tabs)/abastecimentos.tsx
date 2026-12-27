
import { StyleSheet, Text, View } from "react-native";

export default function AbastecimentosScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Abastecimentos</Text>
      <Text style={styles.subtitle}>
        Registre os abastecimentos do veículo.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#14532D",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
  },
});
