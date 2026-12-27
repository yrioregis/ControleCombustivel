import { describe, expect, it } from "vitest";

import { calculateFuelConsumption } from "../src/utils/fuelCalculations";

describe("calculateFuelConsumption", () => {
  it("deve calcular corretamente o consumo em km/l", () => {
    expect(calculateFuelConsumption(10000, 10400, 40)).toBe(10);
  });

  it("deve retornar null quando a quilometragem não avançar", () => {
    expect(calculateFuelConsumption(10000, 10000, 40)).toBeNull();
  });

  it("deve retornar null quando a quilometragem atual for menor", () => {
    expect(calculateFuelConsumption(10000, 9900, 40)).toBeNull();
  });

  it("deve retornar null quando a quantidade de litros for zero", () => {
    expect(calculateFuelConsumption(10000, 10400, 0)).toBeNull();
  });

  it("deve retornar null para valores negativos", () => {
    expect(calculateFuelConsumption(-100, 10400, 40)).toBeNull();
  });

  it("deve arredondar o consumo para duas casas decimais", () => {
    expect(calculateFuelConsumption(10000, 10400, 37)).toBe(10.81);
  });
});