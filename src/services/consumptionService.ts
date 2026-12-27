
import { getRefuelings } from "./refuelingService";
import { calculateFuelConsumption } from "../utils/fuelCalculations";

export async function getAverageConsumption(): Promise<number | null> {
  const refuelings = await getRefuelings();

  const orderedRefuelings = [...refuelings].sort(
    (a, b) => a.odometer - b.odometer || a.id - b.id
  );

  const fullTankIndexes = orderedRefuelings
    .map((refueling, index) => refueling.isFullTank ? index : -1)
    .filter((index) => index !== -1);

  if (fullTankIndexes.length < 2) {
    return null;
  }

  let totalDistance = 0;
  let totalLiters = 0;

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

    const sameFuelType = intervalRefuelings.every(
      (refueling) => refueling.fuelType === currentFullTank.fuelType
    );

    if (!sameFuelType) {
      continue;
    }

    const intervalLiters = intervalRefuelings.reduce(
      (total, refueling) => total + refueling.liters,
      0
    );

    const consumption = calculateFuelConsumption(
      previousFullTank.odometer,
      currentFullTank.odometer,
      intervalLiters
    );

    if (consumption === null) {
      continue;
    }

    totalDistance += distance;
    totalLiters += intervalLiters;
  }

  if (totalLiters <= 0) {
    return null;
  }

  return Number((totalDistance / totalLiters).toFixed(2));
}
