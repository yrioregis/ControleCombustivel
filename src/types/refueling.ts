export type FuelType = "GASOLINA" | "ETANOL";

export interface Refueling {
  id: number;
  vehicleId: number;
  odometer: number;
  fuelType: FuelType;
  liters: number;
  pricePerLiter: number;
  totalCost: number;
  isFullTank: boolean;
  notes: string | null;
  refuelingDate: string;
  createdAt: string;
}