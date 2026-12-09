import { describe, expect, it } from "vitest";
import { createLedger } from "@/features/energy/energyModel";
import { formatWatts, recentHourBars } from "@/features/energy/energyView";

describe("recentHourBars", () => {
  it("returns the latest hours ending now, scaled to the tallest", () => {
    const now = new Date(2026, 4, 10, 10, 30);
    const ledger = { ...createLedger(now), hourlyKwh: Array.from({ length: 24 }, (_, hour) => hour / 10) };
    const bars = recentHourBars(ledger, now, 3);
    expect(bars.map((bar) => bar.hour)).toEqual([8, 9, 10]);
    expect(bars[2].heightPercent).toBe(100);
  });

  it("does not reach into yesterday early in the morning", () => {
    const now = new Date(2026, 4, 10, 1, 0);
    expect(recentHourBars(createLedger(now), now, 9).map((bar) => bar.hour)).toEqual([0, 1]);
  });
});

describe("formatWatts", () => {
  it("switches to kW above 1000 W", () => {
    expect(formatWatts(640.4)).toBe("640 W");
    expect(formatWatts(1234)).toBe("1.23 kW");
  });
});
