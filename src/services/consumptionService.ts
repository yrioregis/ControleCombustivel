import { getRefuelings } from "./refuelingService";
import { calculateFuelConsumption } from "../utils/fuelCalculations";

export async function getAverageConsumption(): Promise<number | null> {
  const refuelings = await getRefuelings();

  const orderedRefuelings = [...refuelings].sort(
    (a, b) => a.odometer - b.odometer
  );

  const fullTankRefuelings = orderedRefuelings.filter(
    (refueling) => refueling.isFullTank
  );

  if (fullTankRefuelings.length < 2) {
    return null;
  }

  const previousFullTank =
    fullTankRefuelings[fullTankRefuelings.length - 2];

  const currentFullTank =
    fullTankRefuelings[fullTankRefuelings.length - 1];

  const intermediateRefuelings = orderedRefuelings.filter(
    (refueling) =>
      refueling.odometer > previousFullTank.odometer &&
      refueling.odometer <= currentFullTank.odometer
  );

  const totalLiters = intermediateRefuelings.reduce(
    (total, refueling) => total + refueling.liters,
    0
  );

  return calculateFuelConsumption(
    previousFullTank.odometer,
    currentFullTank.odometer,
    totalLiters
  );
}