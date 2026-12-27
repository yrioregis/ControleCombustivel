
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getRefuelings } from "../src/services/refuelingService";
import { getAverageConsumption } from "../src/services/consumptionService";

vi.mock("../src/services/refuelingService", () => ({
  getRefuelings: vi.fn(),
}));

const mockedGetRefuelings = vi.mocked(getRefuelings);

describe("getAverageConsumption", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve calcular o consumo considerando abastecimentos parciais", async () => {
    mockedGetRefuelings.mockResolvedValue([
      {
        id: 3,
        vehicleId: 1,
        odometer: 10400,
        fuelType: "GASOLINA",
        liters: 20,
        pricePerLiter: 6,
        totalCost: 120,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-27",
        createdAt: "2026-12-27",
      },
      {
        id: 2,
        vehicleId: 1,
        odometer: 10200,
        fuelType: "GASOLINA",
        liters: 20,
        pricePerLiter: 6,
        totalCost: 120,
        isFullTank: false,
        notes: null,
        refuelingDate: "2026-12-20",
        createdAt: "2026-12-20",
      },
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
    ]);

    await expect(getAverageConsumption()).resolves.toBe(10);
  });

  it("deve calcular a média histórica ponderada entre vários intervalos", async () => {
    mockedGetRefuelings.mockResolvedValue([
      {
        id: 1,
        vehicleId: 1,
        odometer: 10000,
        fuelType: "GASOLINA",
        liters: 30,
        pricePerLiter: 6,
        totalCost: 180,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-01",
        createdAt: "2026-12-01",
      },
      {
        id: 2,
        vehicleId: 1,
        odometer: 10300,
        fuelType: "GASOLINA",
        liters: 30,
        pricePerLiter: 6,
        totalCost: 180,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-10",
        createdAt: "2026-12-10",
      },
      {
        id: 3,
        vehicleId: 1,
        odometer: 10700,
        fuelType: "GASOLINA",
        liters: 40,
        pricePerLiter: 6,
        totalCost: 240,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-20",
        createdAt: "2026-12-20",
      },
    ]);

    await expect(getAverageConsumption()).resolves.toBe(10);
  });

  it("deve ignorar intervalos que misturam gasolina e etanol", async () => {
    mockedGetRefuelings.mockResolvedValue([
      {
        id: 1,
        vehicleId: 1,
        odometer: 10000,
        fuelType: "GASOLINA",
        liters: 30,
        pricePerLiter: 6,
        totalCost: 180,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-01",
        createdAt: "2026-12-01",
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
        refuelingDate: "2026-12-10",
        createdAt: "2026-12-10",
      },
      {
        id: 3,
        vehicleId: 1,
        odometer: 10400,
        fuelType: "GASOLINA",
        liters: 20,
        pricePerLiter: 6,
        totalCost: 120,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-20",
        createdAt: "2026-12-20",
      },
      {
        id: 4,
        vehicleId: 1,
        odometer: 10800,
        fuelType: "GASOLINA",
        liters: 40,
        pricePerLiter: 6,
        totalCost: 240,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-27",
        createdAt: "2026-12-27",
      },
    ]);

    await expect(getAverageConsumption()).resolves.toBe(10);
  });

  it("deve retornar null quando houver menos de dois abastecimentos completos", async () => {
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
    ]);

    await expect(getAverageConsumption()).resolves.toBeNull();
  });

  it("deve retornar null quando não houver abastecimentos", async () => {
    mockedGetRefuelings.mockResolvedValue([]);

    await expect(getAverageConsumption()).resolves.toBeNull();
  });
});
