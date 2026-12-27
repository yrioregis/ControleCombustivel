export function calculateCostPerKm(
  totalCost: number,
  distance: number
): number | null {
  if (
    !Number.isFinite(totalCost) ||
    !Number.isFinite(distance) ||
    totalCost < 0 ||
    distance <= 0
  ) {
    return null;
  }

  return Number((totalCost / distance).toFixed(2));
}