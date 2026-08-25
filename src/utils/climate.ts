export function getComfortLabel(temperature: number): string {
  if (temperature <= 18) return "Crisp";
  if (temperature <= 21) return "Cool";
  if (temperature <= 24) return "Comfort";
  if (temperature <= 27) return "Warm";
  return "Cozy";
}
