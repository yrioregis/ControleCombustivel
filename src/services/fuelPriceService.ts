import { getDatabase } from "../database/database";
import type { FuelPrices } from "../types/fuelPrice";

interface SaveFuelPricesData {
  gasolinePrice: number;
  ethanolPrice: number;
}

export async function getFuelPrices(): Promise<FuelPrices | null> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{
    id: number;
    gasoline_price: number;
    ethanol_price: number;
    updated_at: string;
  }>(
    `SELECT *
     FROM fuel_prices
     WHERE id = 1`
  );

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    gasolinePrice: row.gasoline_price,
    ethanolPrice: row.ethanol_price,
    updatedAt: row.updated_at,
  };
}

export async function saveFuelPrices(
  data: SaveFuelPricesData
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `INSERT INTO fuel_prices (
      id,
      gasoline_price,
      ethanol_price,
      updated_at
    )
    VALUES (1, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      gasoline_price = excluded.gasoline_price,
      ethanol_price = excluded.ethanol_price,
      updated_at = excluded.updated_at`,
    [
      data.gasolinePrice,
      data.ethanolPrice,
      new Date().toISOString(),
    ]
  );
}