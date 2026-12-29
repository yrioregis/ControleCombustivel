export interface FuelPrices {
  id: number;
  gasolinePrice: number;
  ethanolPrice: number;
  updatedAt: string;
}

export type AdvantageousFuel = "GASOLINA" | "ETANOL" | null;

export interface FuelComparison {
  gasolinePrice: number;
  ethanolPrice: number;
  ratio: number;
  advantageousFuel: AdvantageousFuel;
}