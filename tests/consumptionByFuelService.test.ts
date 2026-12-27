
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getRefuelings } from "../src/services/refuelingService";
import { getConsumptionByFuel } from "../src/services/consumptionByFuelService";

vi.mock("../src/services/refuelingService", () => ({
  getRefuelings: vi.fn(),
}));

const mockedGetRefuelings = vi.mocked(getRefuelings);

describe("getConsumptionByFuel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve calcular o consumo de gasolina e etanol separadamente", async () => {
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
        odometer: 10300,
        fuelType: "ETANOL",
        liters: 40,
        pricePerLiter: 4,
        totalCost: 160,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-15",
        createdAt: "2026-12-15",
      },
      {
        id: 4,
        vehicleId: 1,
        odometer: 10700,
        fuelType: "ETANOL",
        liters: 40,
        pricePerLiter: 4,
        totalCost: 160,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-20",
        createdAt: "2026-12-20",
      },
    ]);

    const result = await getConsumptionByFuel();

    expect(result.GASOLINA.averageConsumption).toBe(10);
    expect(result.ETANOL.averageConsumption).toBe(10);
    expect(result.GASOLINA.totalDistance).toBe(300);
    expect(result.ETANOL.totalDistance).toBe(400);
    expect(result.GASOLINA.totalLiters).toBe(30);
    expect(result.ETANOL.totalLiters).toBe(40);
  });

  it("deve retornar valores nulos quando não houver intervalos válidos", async () => {
    mockedGetRefuelings.mockResolvedValue([]);

    const result = await getConsumptionByFuel();

    expect(result.GASOLINA.averageConsumption).toBeNull();
    expect(result.ETANOL.averageConsumption).toBeNull();
    expect(result.GASOLINA.totalDistance).toBe(0);
    expect(result.ETANOL.totalDistance).toBe(0);
    expect(result.GASOLINA.totalLiters).toBe(0);
    expect(result.ETANOL.totalLiters).toBe(0);
  });

  
  it("deve ignorar intervalos mistos sem descartar os intervalos seguintes válidos", async () => {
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
        odometer: 10100,
        fuelType: "ETANOL",
        liters: 20,
        pricePerLiter: 4,
        totalCost: 80,
        isFullTank: false,
        notes: null,
        refuelingDate: "2026-12-05",
        createdAt: "2026-12-05",
      },
      {
        id: 3,
        vehicleId: 1,
        odometer: 10200,
        fuelType: "GASOLINA",
        liters: 20,
        pricePerLiter: 6,
        totalCost: 120,
        isFullTank: true,
        notes: null,
        refuelingDate: "2026-12-10",
        createdAt: "2026-12-10",
      },
      {
        id: 4,
        vehicleId: 1,
        odometer: 10600,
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

    const result = await getConsumptionByFuel();

    expect(result.GASOLINA.averageConsumption).toBe(10);
    expect(result.GASOLINA.totalDistance).toBe(400);
    expect(result.GASOLINA.totalLiters).toBe(40);

    expect(result.ETANOL.averageConsumption).toBeNull();
    expect(result.ETANOL.totalDistance).toBe(0);
    expect(result.ETANOL.totalLiters).toBe(0);
  });

});
