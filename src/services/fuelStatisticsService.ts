import { getRefuelings } from "./refuelingService";

export interface FuelStatistics {
  totalCost: number;
  totalLiters: number;
  averagePricePerLiter: number;
  totalRefuelings: number;
}

export async function getFuelStatistics(): Promise<FuelStatistics> {
  const refuelings = await getRefuelings();

  const totalCost = refuelings.reduce(
    (total, item) => total + item.totalCost,
    0
  );

  const totalLiters = refuelings.reduce(
    (total, item) => total + item.liters,
    0
  );

  const averagePricePerLiter =
    totalLiters > 0
      ? Number((totalCost / totalLiters).toFixed(2))
      : 0;

  return {
    totalCost: Number(totalCost.toFixed(2)),
    totalLiters: Number(totalLiters.toFixed(2)),
    averagePricePerLiter,
    totalRefuelings: refuelings.length,
  };
}