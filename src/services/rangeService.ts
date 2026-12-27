import { getVehicle } from "./vehicleService";
import { calculateEstimatedRange } from "../utils/rangeCalculations";

export async function getEstimatedRange(
  availableLiters: number
): Promise<number | null> {
  const vehicle = await getVehicle();

  if (!vehicle) {
    return null;
  }

  const { getAverageConsumption } = await import("./consumptionService");

  const averageConsumption = await getAverageConsumption();

  if (averageConsumption === null) {
    return null;
  }

  const liters = Math.min(
    availableLiters,
    vehicle.fuelTankCapacity
  );

  return calculateEstimatedRange(
    averageConsumption,
    liters
  );
}