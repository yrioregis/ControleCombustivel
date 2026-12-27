import { getDatabase } from "../database/database";
import type { Vehicle } from "../types/vehicle";

export async function createVehicle(
  name: string,
  fuelTankCapacity: number
): Promise<number> {
  const db = await getDatabase();

  const result = await db.runAsync(
    `INSERT INTO vehicles (name, fuel_tank_capacity)
     VALUES (?, ?)`,
    [name, fuelTankCapacity]
  );

  return result.lastInsertRowId;
}

export async function getVehicle(): Promise<Vehicle | null> {
  const db = await getDatabase();

  const vehicle = await db.getFirstAsync<{
    id: number;
    name: string;
    fuel_tank_capacity: number;
    created_at: string;
  }>(
    `SELECT * FROM vehicles ORDER BY id LIMIT 1`
  );

  if (!vehicle) {
    return null;
  }

  return {
    id: vehicle.id,
    name: vehicle.name,
    fuelTankCapacity: vehicle.fuel_tank_capacity,
    createdAt: vehicle.created_at,
  };
}