import type { EnergyLedger } from "@/features/energy/energyModel";

export interface HourBar { hour: number; kwh: number; heightPercent: number; }

/** The last `count` hourly buckets up to and including the current hour, scaled for a bar chart. */
export function recentHourBars(ledger: EnergyLedger, now: Date, count: number): HourBar[] {
  const current = now.getHours();
  const hours = Array.from({ length: count }, (_, index) => current - count + 1 + index).filter((hour) => hour >= 0);
  const values = hours.map((hour) => ledger.hourlyKwh[hour] ?? 0);
  const max = Math.max(...values, 0.01);
  return hours.map((hour, index) => ({ hour, kwh: values[index], heightPercent: Math.max(6, Math.round((values[index] / max) * 100)) }));
}

export function formatWatts(watts: number): string {
  return watts >= 1000 ? `${(watts / 1000).toFixed(2)} kW` : `${Math.round(watts)} W`;
}
