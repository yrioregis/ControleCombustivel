import { getDatabase } from "../database/database";
import type { FuelType, Refueling } from "../types/refueling";

interface CreateRefuelingData {
  vehicleId: number;
  odometer: number;
  fuelType: FuelType;
  liters: number;
  pricePerLiter: number;
  isFullTank: boolean;
  notes?: string;
  refuelingDate: string;
}

export async function createRefueling(
  data: CreateRefuelingData
): Promise<number> {
  const db = await getDatabase();

  const totalCost = Number(
    (data.liters * data.pricePerLiter).toFixed(2)
  );

  const result = await db.runAsync(
    `INSERT INTO refuelings (
      vehicle_id,
      odometer,
      fuel_type,
      liters,
      price_per_liter,
      total_cost,
      is_full_tank,
      notes,
      refueling_date
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.vehicleId,
      data.odometer,
      data.fuelType,
      data.liters,
      data.pricePerLiter,
      totalCost,
      data.isFullTank ? 1 : 0,
      data.notes ?? null,
      data.refuelingDate,
    ]
  );

  return result.lastInsertRowId;
}

export async function getRefuelings(): Promise<Refueling[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<{
    id: number;
    vehicle_id: number;
    odometer: number;
    fuel_type: FuelType;
    liters: number;
    price_per_liter: number;
    total_cost: number;
    is_full_tank: number;
    notes: string | null;
    refueling_date: string;
    created_at: string;
  }>(
    `SELECT *
     FROM refuelings
     ORDER BY odometer DESC, id DESC`
  );

  return rows.map((row) => ({
    id: row.id,
    vehicleId: row.vehicle_id,
    odometer: row.odometer,
    fuelType: row.fuel_type,
    liters: row.liters,
    pricePerLiter: row.price_per_liter,
    totalCost: row.total_cost,
    isFullTank: row.is_full_tank === 1,
    notes: row.notes,
    refuelingDate: row.refueling_date,
    createdAt: row.created_at,
  }));
}

export async function deleteRefueling(id: number): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `DELETE FROM refuelings WHERE id = ?`,
    [id]
  );
}

export async function deleteAllRefuelings(): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(`DELETE FROM refuelings`);
}