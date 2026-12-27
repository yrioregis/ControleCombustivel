export function calculateEstimatedRange(
  averageConsumption: number,
  availableLiters: number
): number | null {
  if (
    !Number.isFinite(averageConsumption) ||
    !Number.isFinite(availableLiters) ||
    averageConsumption <= 0 ||
    availableLiters < 0
  ) {
    return null;
  }

  return Number(
    (averageConsumption * availableLiters).toFixed(2)
  );
}