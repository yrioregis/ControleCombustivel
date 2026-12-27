import { describe, expect, it } from "vitest";

import { calculateEstimatedRange } from "../src/utils/rangeCalculations";

describe("calculateEstimatedRange", () => {
  it("deve calcular corretamente a autonomia", () => {
    expect(calculateEstimatedRange(10, 40)).toBe(400);
  });

  it("deve arredondar o resultado para duas casas decimais", () => {
    expect(calculateEstimatedRange(10.5, 35)).toBe(367.5);
  });

  it("deve retornar null quando o consumo for zero", () => {
    expect(calculateEstimatedRange(0, 40)).toBeNull();
  });

  it("deve retornar null quando o consumo for negativo", () => {
    expect(calculateEstimatedRange(-10, 40)).toBeNull();
  });

  it("deve retornar null quando os litros disponíveis forem negativos", () => {
    expect(calculateEstimatedRange(10, -5)).toBeNull();
  });

  it("deve aceitar zero litros disponíveis", () => {
    expect(calculateEstimatedRange(10, 0)).toBe(0);
  });
});