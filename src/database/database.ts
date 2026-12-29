import * as SQLite from "expo-sqlite";

const DATABASE_NAME = "controle_combustivel.db";


export async function getDatabase() {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

  await db.execAsync("PRAGMA foreign_keys = ON;");

  return db;
}


export async function initializeDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      fuel_tank_capacity REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS refuelings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vehicle_id INTEGER NOT NULL,
      odometer REAL NOT NULL,
      fuel_type TEXT NOT NULL CHECK (fuel_type IN ('GASOLINA', 'ETANOL')),
      liters REAL NOT NULL,
      price_per_liter REAL NOT NULL,
      total_cost REAL NOT NULL,
      is_full_tank INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      refueling_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (vehicle_id)
        REFERENCES vehicles(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS fuel_prices (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      gasoline_price REAL NOT NULL,
      ethanol_price REAL NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  return db;
}