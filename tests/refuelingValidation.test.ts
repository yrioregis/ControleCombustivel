import { describe, expect, it } from "vitest";

import { validateRefueling } from "../src/utils/refuelingValidation";

describe("validateRefueling", () => {
  const validData = {
    odometer: 15000,
    fuelType: "GASOLINA" as const,
    liters: 40,
    pricePerLiter: 5.89,
    isFullTank: true,
    refuelingDate: "2026-12-27",
  };

  it("deve aceitar um abastecimento válido", () => {
    expect(validateRefueling(validData)).toBeNull();
  });

  it("deve rejeitar quilometragem negativa", () => {
    expect(
      validateRefueling({ ...validData, odometer: -1 })
    ).toBe("Informe uma quilometragem válida.");
  });

  it("deve rejeitar quantidade de litros igual a zero", () => {
    expect(
      validateRefueling({ ...validData, liters: 0 })
    ).toBe("Informe uma quantidade de litros válida.");
  });

  it("deve rejeitar preço por litro igual a zero", () => {
    expect(
      validateRefueling({ ...validData, pricePerLiter: 0 })
    ).toBe("Informe um preço por litro válido.");
  });

  it("deve rejeitar combustível inválido", () => {
    expect(
      validateRefueling({
        ...validData,
        fuelType: "DIESEL" as "GASOLINA",
      })
    ).toBe("Selecione um combustível válido.");
  });

  it("deve rejeitar data inválida", () => {
    expect(
      validateRefueling({ ...validData, refuelingDate: "data-invalida" })
    ).toBe("Informe uma data válida.");
  });
});