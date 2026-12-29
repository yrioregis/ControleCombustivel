import type {
  FuelComparison,
  FuelPrices,
} from "../types/fuelPrice";

export function calculateFuelComparison(
  prices: FuelPrices
): FuelComparison {
  const ratio =
    (prices.ethanolPrice / prices.gasolinePrice) * 100;

  let advantageousFuel: FuelComparison["advantageousFuel"];

  if (ratio <= 70) {
    advantageousFuel = "ETANOL";
  } else {
    advantageousFuel = "GASOLINA";
  }

  return {
    gasolinePrice: prices.gasolinePrice,
    ethanolPrice: prices.ethanolPrice,
    ratio: Number(ratio.toFixed(2)),
    advantageousFuel,
  };
}