import { describe, expect, it } from "vitest";
import {
  advanceLedger,
  climateActivity,
  climateEffort,
  compareWithYesterday,
  computePowerBreakdown,
  createLedger,
  estimateSolarKwh,
  batteryReserveHours,
} from "@/features/energy/energyModel";
import { createInitialHomeState } from "@/store/homeDefaults";
import { allRooms } from "@/types/home";

const home = createInitialHomeState();

describe("computePowerBreakdown", () => {
  it("turning every light off lowers the total power", () => {
    const on = computePowerBreakdown(home, 22);
    const off = computePowerBreakdown({ ...home, roomLights: allRooms(() => ({ isOn: false, brightness: 50 })) }, 22);
    expect(off.lights).toBe(0);
    expect(off.total).toBeLessThan(on.total);
  });

  it("scales lighting with brightness", () => {
    const dim = computePowerBreakdown({ ...home, roomLights: allRooms(() => ({ isOn: true, brightness: 20 })) }, 22);
    const bright = computePowerBreakdown({ ...home, roomLights: allRooms(() => ({ isOn: true, brightness: 80 })) }, 22);
    expect(bright.lights).toBeCloseTo(dim.lights * 4);
  });

  it("climate costs nothing when targets match the outdoor temperature", () => {
    const climate = { ...home.climate, roomTargets: allRooms(() => 22) };
    expect(computePowerBreakdown({ ...home, climate }, 22).climate).toBe(0);
    expect(computePowerBreakdown({ ...home, climate }, 30).climate).toBeGreaterThan(0);
  });

  it("media draws more while playing than paused", () => {
    const playing = computePowerBreakdown({ ...home, music: { ...home.music, isPlaying: true } }, 22).media;
    const paused = computePowerBreakdown({ ...home, music: { ...home.music, isPlaying: false } }, 22).media;
    expect(playing).toBeGreaterThan(paused);
  });

  it("always includes an always-on baseline and sums the parts", () => {
    const power = computePowerBreakdown(home, 22);
    expect(power.alwaysOn).toBeGreaterThan(0);
    expect(power.total).toBeCloseTo(power.lights + power.climate + power.media + power.alwaysOn);
  });
});

describe("climateEffort", () => {
  it("heat mode only heats, cool mode only cools", () => {
    expect(climateEffort(24, 18, "heat")).toBeGreaterThan(0);
    expect(climateEffort(18, 24, "heat")).toBe(0);
    expect(climateEffort(18, 24, "cool")).toBeGreaterThan(0);
    expect(climateEffort(24, 18, "cool")).toBe(0);
  });

  it("describes what the unit is doing", () => {
    expect(climateActivity(24, 18, "auto")).toBe("Heating");
    expect(climateActivity(20, 28, "auto")).toBe("Cooling");
    expect(climateActivity(22, 22, "auto")).toBe("Holding steady");
    expect(climateActivity(18, 24, "heat")).toBe("Holding steady");
  });

  it("eco works less hard than auto", () => {
    expect(climateEffort(24, 18, "eco")).toBeLessThan(climateEffort(24, 18, "auto"));
  });
});

describe("energy ledger", () => {
  const morning = new Date(2026, 4, 10, 9, 0, 0);

  it("seeds a plausible day so far", () => {
    expect(createLedger(new Date(2026, 4, 10, 0, 0)).todayKwh).toBe(0);
    const ledger = createLedger(new Date(2026, 4, 10, 15, 30));
    expect(ledger.todayKwh).toBeGreaterThan(2);
    expect(ledger.hourlyKwh).toHaveLength(24);
    expect(ledger.yesterdayKwh).toBeGreaterThan(ledger.todayKwh);
  });

  it("accumulates watts over elapsed time into today's kWh and the current hour", () => {
    const start = { ...createLedger(morning), lastTickAt: morning.getTime() };
    const later = new Date(morning.getTime() + 60_000);
    const next = advanceLedger(start, later, 1200);
    expect(next.todayKwh - start.todayKwh).toBeCloseTo(0.02, 5);
    expect(next.hourlyKwh[9] - start.hourlyKwh[9]).toBeCloseTo(0.02, 5);
    expect(next.lastTickAt).toBe(later.getTime());
  });

  it("caps long gaps so a sleeping tab does not invent consumption", () => {
    const start = { ...createLedger(morning), lastTickAt: morning.getTime() };
    const next = advanceLedger(start, new Date(morning.getTime() + 3 * 3_600_000), 1000);
    expect(next.todayKwh - start.todayKwh).toBeLessThanOrEqual(1000 * 5 / 60 / 1000 + 1e-9);
  });

  it("rolls over at midnight, keeping yesterday's total", () => {
    const late = new Date(2026, 4, 10, 23, 59, 0);
    const start = { ...createLedger(late), lastTickAt: late.getTime() };
    const next = advanceLedger(start, new Date(2026, 4, 11, 0, 0, 30), 600);
    expect(next.dayKey).toBe("2026-05-11");
    expect(next.yesterdayKwh).toBeCloseTo(start.todayKwh, 1);
    expect(next.todayKwh).toBeLessThan(0.01);
  });

  it("compares with yesterday at the same time of day", () => {
    const now = new Date(2026, 4, 10, 12, 0);
    const ledger = { ...createLedger(now), todayKwh: 4, yesterdayKwh: 10 };
    expect(compareWithYesterday(ledger, now)).toBe(-20);
  });
});

describe("solar and battery", () => {
  it("produces no solar before sunrise and some by the afternoon", () => {
    expect(estimateSolarKwh(new Date(2026, 4, 10, 5, 0))).toBe(0);
    expect(estimateSolarKwh(new Date(2026, 4, 10, 15, 0))).toBeGreaterThan(1);
  });

  it("battery reserve shrinks as power grows", () => {
    expect(batteryReserveHours(74, 500)).toBeGreaterThan(batteryReserveHours(74, 1500));
  });
});
