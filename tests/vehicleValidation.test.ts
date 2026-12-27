import { describe, expect, it } from "vitest";

import { validateVehicle } from "../src/utils/vehicleValidation";

describe("validateVehicle", () => {
  it("deve aceitar um veículo válido", () => {
    expect(
      validateVehicle({
        name: "Meu carro",
        fuelTankCapacity: 50,
      })
    ).toBeNull();
  });

  it("deve rejeitar nome vazio", () => {
    expect(
      validateVehicle({
        name: "   ",
        fuelTankCapacity: 50,
      })
    ).toBe("Informe o nome do veículo.");
  });

  it("deve rejeitar capacidade igual a zero", () => {
    expect(
      validateVehicle({
        name: "Meu carro",
        fuelTankCapacity: 0,
      })
    ).toBe("Informe uma capacidade de tanque válida.");
  });

  it("deve rejeitar capacidade negativa", () => {
    expect(
      validateVehicle({
        name: "Meu carro",
        fuelTankCapacity: -10,
      })
    ).toBe("Informe uma capacidade de tanque válida.");
  });

  it("deve rejeitar capacidade acima de 200 litros", () => {
    expect(
      validateVehicle({
        name: "Meu carro",
        fuelTankCapacity: 201,
      })
    ).toBe("A capacidade do tanque não pode ultrapassar 200 litros.");
  });

  it("deve aceitar capacidade de 200 litros", () => {
    expect(
      validateVehicle({
        name: "Meu carro",
        fuelTankCapacity: 200,
      })
    ).toBeNull();
  });
});