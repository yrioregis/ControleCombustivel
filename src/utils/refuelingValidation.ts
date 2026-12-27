import type { FuelType } from "../types/refueling";

export interface RefuelingValidationData {
  odometer: number;
  fuelType: FuelType;
  liters: number;
  pricePerLiter: number;
  isFullTank: boolean;
  refuelingDate: string;
}

export function validateRefueling(
  data: RefuelingValidationData
): string | null {
  if (!Number.isFinite(data.odometer) || data.odometer < 0) {
    return "Informe uma quilometragem válida.";
  }

  if (!["GASOLINA", "ETANOL"].includes(data.fuelType)) {
    return "Selecione um combustível válido.";
  }

  if (!Number.isFinite(data.liters) || data.liters <= 0) {
    return "Informe uma quantidade de litros válida.";
  }

  if (
    !Number.isFinite(data.pricePerLiter) ||
    data.pricePerLiter <= 0
  ) {
    return "Informe um preço por litro válido.";
  }

  if (
    !data.refuelingDate ||
    Number.isNaN(Date.parse(data.refuelingDate))
  ) {
    return "Informe uma data válida.";
  }

  return null;
}