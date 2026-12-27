export interface VehicleValidationData {
  name: string;
  fuelTankCapacity: number;
}

export function validateVehicle(
  data: VehicleValidationData
): string | null {
  if (!data.name.trim()) {
    return "Informe o nome do veículo.";
  }

  if (
    !Number.isFinite(data.fuelTankCapacity) ||
    data.fuelTankCapacity <= 0
  ) {
    return "Informe uma capacidade de tanque válida.";
  }

  if (data.fuelTankCapacity > 200) {
    return "A capacidade do tanque não pode ultrapassar 200 litros.";
  }

  return null;
}