import { beforeEach, describe, expect, it, vi } from "vitest";

import { getRefuelings } from "../src/services/refuelingService";
import { getFuelStatistics } from "../src/services/fuelStatisticsService";

vi.mock("../src/services/refuelingService", () => ({
  getRefuelings: vi.fn(),
}));

const mockedGetRefuelings = vi.mocked(getRefuelings);

describe("getFuelStatistics", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve calcular corretamente as estatísticas", async () => {
    mockedGetRefuelings.mockResolvedValue([
      {
        id: 1,
        vehicleId: 1,
        odometer: 10000,
        fuelType: "GASOLINA",
        liters: 40,
        pricePerLiter: 6,
        totalCost: 240,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-15",
        createdAt: "2026-12-15",
      },
      {
        id: 2,
        vehicleId: 1,
        odometer: 10200,
        fuelType: "ETANOL",
        liters: 20,
        pricePerLiter: 4,
        totalCost: 80,
        isFullTank: false,
        notes: null,
        refuelingDate: "2026-12-20",
        createdAt: "2026-12-20",
      },
    ]);

    await expect(getFuelStatistics()).resolves.toEqual({
      totalCost: 320,
      totalLiters: 60,
      averagePricePerLiter: 5.33,
      totalRefuelings: 2,
    });
  });

  it("deve retornar estatísticas zeradas quando não houver abastecimentos", async () => {
    mockedGetRefuelings.mockResolvedValue([]);

    await expect(getFuelStatistics()).resolves.toEqual({
      totalCost: 0,
      totalLiters: 0,
      averagePricePerLiter: 0,
      totalRefuelings: 0,
    });
  });
});