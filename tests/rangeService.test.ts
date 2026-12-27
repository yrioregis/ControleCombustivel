import { beforeEach, describe, expect, it, vi } from "vitest";

import { getVehicle } from "../src/services/vehicleService";
import { getAverageConsumption } from "../src/services/consumptionService";
import { getEstimatedRange } from "../src/services/rangeService";

vi.mock("../src/services/vehicleService", () => ({
  getVehicle: vi.fn(),
}));

vi.mock("../src/services/consumptionService", () => ({
  getAverageConsumption: vi.fn(),
}));

const mockedGetVehicle = vi.mocked(getVehicle);
const mockedGetAverageConsumption = vi.mocked(getAverageConsumption);

describe("getEstimatedRange", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve calcular a autonomia estimada", async () => {
    mockedGetVehicle.mockResolvedValue({
      id: 1,
      name: "Meu veículo",
      fuelTankCapacity: 50,
      createdAt: "2026-12-27",
    });

    mockedGetAverageConsumption.mockResolvedValue(10);

    await expect(getEstimatedRange(30)).resolves.toBe(300);
  });

  it("deve limitar os litros à capacidade do tanque", async () => {
    mockedGetVehicle.mockResolvedValue({
      id: 1,
      name: "Meu veículo",
      fuelTankCapacity: 50,
      createdAt: "2026-12-27",
    });

    mockedGetAverageConsumption.mockResolvedValue(10);

    await expect(getEstimatedRange(60)).resolves.toBe(500);
  });

  it("deve retornar null quando não existir veículo cadastrado", async () => {
    mockedGetVehicle.mockResolvedValue(null);

    await expect(getEstimatedRange(30)).resolves.toBeNull();
  });

  it("deve retornar null quando não houver consumo calculado", async () => {
    mockedGetVehicle.mockResolvedValue({
      id: 1,
      name: "Meu veículo",
      fuelTankCapacity: 50,
      createdAt: "2026-12-27",
    });

    mockedGetAverageConsumption.mockResolvedValue(null);

    await expect(getEstimatedRange(30)).resolves.toBeNull();
  });
});