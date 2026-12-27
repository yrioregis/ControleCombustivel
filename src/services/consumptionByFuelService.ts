
import { getRefuelings } from "./refuelingService";
import { calculateFuelConsumption } from "../utils/fuelCalculations";
import type { FuelType } from "../types/refueling";

export interface FuelConsumptionResult {
  averageConsumption: number | null;
  totalDistance: number;
  totalLiters: number;
}

export type ConsumptionByFuel = Record<
  FuelType,
  FuelConsumptionResult
>;

function createEmptyResult(): FuelConsumptionResult {
  return {
    averageConsumption: null,
    totalDistance: 0,
    totalLiters: 0,
  };
}

export async function getConsumptionByFuel(): Promise<ConsumptionByFuel> {
  const refuelings = await getRefuelings();

  const orderedRefuelings = [...refuelings].sort(
    (a, b) => a.odometer - b.odometer || a.id - b.id
  );

  const fullTankIndexes = orderedRefuelings
    .map((refueling, index) => refueling.isFullTank ? index : -1)
    .filter((index) => index !== -1);

  const results: ConsumptionByFuel = {
    GASOLINA: createEmptyResult(),
    ETANOL: createEmptyResult(),
  };

  for (let index = 1; index < fullTankIndexes.length; index++) {
    const previousIndex = fullTankIndexes[index - 1];
    const currentIndex = fullTankIndexes[index];

    const previousFullTank = orderedRefuelings[previousIndex];
    const currentFullTank = orderedRefuelings[currentIndex];

    const distance =
      currentFullTank.odometer - previousFullTank.odometer;

    if (distance <= 0) {
      continue;
    }

    const intervalRefuelings = orderedRefuelings.slice(
      previousIndex + 1,
      currentIndex + 1
    );

    const fuelType = currentFullTank.fuelType;

    const sameFuelType = intervalRefuelings.every(
      (refueling) => refueling.fuelType === fuelType
    );

    if (!sameFuelType) {
      continue;
    }

    const totalLiters = intervalRefuelings.reduce(
      (total, refueling) => total + refueling.liters,
      0
    );

    const consumption = calculateFuelConsumption(
      previousFullTank.odometer,
      currentFullTank.odometer,
      totalLiters
    );

    if (consumption === null) {
      continue;
    }

    results[fuelType].totalDistance += distance;
    results[fuelType].totalLiters += totalLiters;
  }

  for (const fuelType of ["GASOLINA", "ETANOL"] as const) {
    const result = results[fuelType];

    if (result.totalLiters > 0) {
      result.averageConsumption = Number(
        (result.totalDistance / result.totalLiters).toFixed(2)
      );

      result.totalLiters = Number(result.totalLiters.toFixed(2));
      result.totalDistance = Number(result.totalDistance.toFixed(2));
    }
  }

  return results;
}
