export function calculateFuelConsumption(
  previousOdometer: number,
  currentOdometer: number,
  liters: number
): number | null {
  if (
    !Number.isFinite(previousOdometer) ||
    !Number.isFinite(currentOdometer) ||
    !Number.isFinite(liters) ||
    previousOdometer < 0 ||
    currentOdometer <= previousOdometer ||
    liters <= 0
  ) {
    return null;
  }

  const distance = currentOdometer - previousOdometer;

  return Number((distance / liters).toFixed(2));
}