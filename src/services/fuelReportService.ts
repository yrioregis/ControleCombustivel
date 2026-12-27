
import { getRefuelings } from "./refuelingService";
import type { FuelType } from "../types/refueling";

export type FuelReportFilter =
  | {
      period: "ALL";
    }
  | {
      period: "CURRENT_MONTH";
    }
  | {
      period: "MONTH";
      year: number;
      month: number;
    }
  | {
      period: "YEAR";
      year: number;
    };

export interface FuelReportItem {
  totalCost: number;
  totalLiters: number;
  totalRefuelings: number;
  averagePricePerLiter: number;
}

export type FuelReport = Record<FuelType, FuelReportItem>;

function createEmptyItem(): FuelReportItem {
  return {
    totalCost: 0,
    totalLiters: 0,
    totalRefuelings: 0,
    averagePricePerLiter: 0,
  };
}

function filterRefuelings(
  refuelings: Awaited<ReturnType<typeof getRefuelings>>,
  filter: FuelReportFilter
) {
  switch (filter.period) {
    case "ALL":
      return refuelings;

    case "CURRENT_MONTH": {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const prefix = `${year}-${month}`;

      return refuelings.filter((item) =>
        item.refuelingDate.startsWith(prefix)
      );
    }

    case "MONTH": {
      if (filter.month < 1 || filter.month > 12) {
        return [];
      }

      const month = String(filter.month).padStart(2, "0");
      const prefix = `${filter.year}-${month}`;

      return refuelings.filter((item) =>
        item.refuelingDate.startsWith(prefix)
      );
    }

    case "YEAR":
      return refuelings.filter((item) =>
        item.refuelingDate.startsWith(`${filter.year}-`)
      );
  }
}

export async function getFuelReport(
  filter: FuelReportFilter = { period: "ALL" }
): Promise<FuelReport> {
  const refuelings = await getRefuelings();

  const filteredRefuelings = filterRefuelings(refuelings, filter);

  const result: FuelReport = {
    GASOLINA: createEmptyItem(),
    ETANOL: createEmptyItem(),
  };

  for (const refueling of filteredRefuelings) {
    const item = result[refueling.fuelType];

    item.totalCost += refueling.totalCost;
    item.totalLiters += refueling.liters;
    item.totalRefuelings += 1;
  }

  for (const fuelType of ["GASOLINA", "ETANOL"] as const) {
    const item = result[fuelType];

    item.totalCost = Number(item.totalCost.toFixed(2));
    item.totalLiters = Number(item.totalLiters.toFixed(2));

    item.averagePricePerLiter =
      item.totalLiters > 0
        ? Number((item.totalCost / item.totalLiters).toFixed(2))
        : 0;
  }

  return result;
}
