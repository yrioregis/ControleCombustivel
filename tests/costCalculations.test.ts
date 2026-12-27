import { describe, expect, it } from "vitest";

import { calculateCostPerKm } from "../src/utils/costCalculations";

describe("calculateCostPerKm", () => {
  it("deve calcular corretamente o custo por quilômetro", () => {
    expect(calculateCostPerKm(200, 400)).toBe(0.5);
  });

  it("deve arredondar o resultado para duas casas decimais", () => {
    expect(calculateCostPerKm(100, 300)).toBe(0.33);
  });

  it("deve retornar null quando a distância for zero", () => {
    expect(calculateCostPerKm(200, 0)).toBeNull();
  });

  it("deve retornar null quando a distância for negativa", () => {
    expect(calculateCostPerKm(200, -100)).toBeNull();
  });

  it("deve retornar null quando o custo for negativo", () => {
    expect(calculateCostPerKm(-200, 400)).toBeNull();
  });

  it("deve aceitar custo igual a zero", () => {
    expect(calculateCostPerKm(0, 400)).toBe(0);
  });
});