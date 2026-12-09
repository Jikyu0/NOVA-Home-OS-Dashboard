import { ROOM_IDS, type HomeDeviceState } from "@/types/home";
import type { ClimateMode, RoomId } from "@/types/nova";

/** Simulated device ratings, in watts. */
const LIGHT_MAX_WATTS: Record<RoomId, number> = { "living-room": 72, bedroom: 48, kitchen: 64, studio: 56, terrace: 40 };
const CLIMATE_WATTS_PER_DEGREE = 45;
const CLIMATE_MAX_DELTA = 10;
const CLIMATE_DEADBAND = 0.5;
const ECO_FACTOR = 0.6;
const MEDIA_STANDBY_WATTS = 3;
const MEDIA_BASE_WATTS = 15;
const MEDIA_WATTS_PER_VOLUME = 0.6;
const ALWAYS_ON_WATTS = 110;
const CAMERA_WATTS = 6;
/** Used until live weather arrives. */
export const FALLBACK_OUTSIDE_TEMPERATURE = 20;

export interface PowerBreakdown {
  lights: number;
  climate: number;
  media: number;
  alwaysOn: number;
  total: number;
  lightsByRoom: Record<RoomId, number>;
  climateByRoom: Record<RoomId, number>;
}

/** 0..1 effort a climate unit needs to move from the outdoor temperature to its target. */
export function climateEffort(target: number, outside: number, mode: ClimateMode): number {
  const delta = target - outside;
  if (Math.abs(delta) < CLIMATE_DEADBAND) return 0;
  if (mode === "heat" && delta < 0) return 0;
  if (mode === "cool" && delta > 0) return 0;
  const effort = Math.min(Math.abs(delta), CLIMATE_MAX_DELTA) / CLIMATE_MAX_DELTA;
  return mode === "eco" ? effort * ECO_FACTOR : effort;
}

export type ClimateActivity = "Heating" | "Cooling" | "Holding steady";

export function climateActivity(target: number, outside: number, mode: ClimateMode): ClimateActivity {
  if (climateEffort(target, outside, mode) === 0) return "Holding steady";
  return target > outside ? "Heating" : "Cooling";
}

export type PoweredDevices = Pick<HomeDeviceState, "roomLights" | "climate" | "music" | "security">;

export function computePowerBreakdown(home: PoweredDevices, outsideTemperature: number | null): PowerBreakdown {
  const outside = outsideTemperature ?? FALLBACK_OUTSIDE_TEMPERATURE;
  const lightsByRoom = {} as Record<RoomId, number>;
  const climateByRoom = {} as Record<RoomId, number>;
  for (const room of ROOM_IDS) {
    const light = home.roomLights[room];
    lightsByRoom[room] = light.isOn ? LIGHT_MAX_WATTS[room] * (light.brightness / 100) : 0;
    climateByRoom[room] = climateEffort(home.climate.roomTargets[room], outside, home.climate.mode) * CLIMATE_WATTS_PER_DEGREE * CLIMATE_MAX_DELTA;
  }
  const sum = (values: Record<RoomId, number>) => Object.values(values).reduce((total, value) => total + value, 0);
  const lights = sum(lightsByRoom);
  const climate = sum(climateByRoom);
  const media = home.music.isPlaying && !home.music.muted
    ? MEDIA_BASE_WATTS + home.music.volume * MEDIA_WATTS_PER_VOLUME
    : MEDIA_STANDBY_WATTS;
  const alwaysOn = ALWAYS_ON_WATTS + home.security.activeCameras * CAMERA_WATTS;
  return { lights, climate, media, alwaysOn, total: lights + climate + media + alwaysOn, lightsByRoom, climateByRoom };
}

export interface EnergyLedger {
  dayKey: string;
  todayKwh: number;
  hourlyKwh: number[];
  yesterdayKwh: number;
  lastTickAt: number | null;
}

/** Typical household curve (kWh per hour) used to seed the part of the day before the app opened. */
const TYPICAL_HOURLY_KWH = [
  0.22, 0.2, 0.19, 0.19, 0.2, 0.24, 0.34, 0.46, 0.42, 0.36, 0.33, 0.34,
  0.38, 0.36, 0.33, 0.34, 0.4, 0.52, 0.62, 0.6, 0.52, 0.44, 0.34, 0.27,
];
const YESTERDAY_FACTOR = 1.06;
/** Longest gap between ticks that is counted; a suspended tab must not invent consumption. */
export const MAX_TICK_GAP_MS = 5 * 60_000;
const MS_PER_HOUR = 3_600_000;

export function toDayKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const round = (value: number, digits = 4) => Number(value.toFixed(digits));

export function createLedger(now: Date): EnergyLedger {
  const hour = now.getHours();
  const hourlyKwh = TYPICAL_HOURLY_KWH.map((value, index) => {
    if (index < hour) return value;
    if (index === hour) return round(value * (now.getMinutes() / 60));
    return 0;
  });
  return {
    dayKey: toDayKey(now),
    todayKwh: round(hourlyKwh.reduce((total, value) => total + value, 0)),
    hourlyKwh,
    yesterdayKwh: round(TYPICAL_HOURLY_KWH.reduce((total, value) => total + value, 0) * YESTERDAY_FACTOR, 2),
    lastTickAt: now.getTime(),
  };
}

/** Integrates the current power draw since the previous tick. */
export function advanceLedger(ledger: EnergyLedger, now: Date, watts: number): EnergyLedger {
  const nowMs = now.getTime();
  let current = ledger;
  let since = ledger.lastTickAt ?? nowMs;
  if (ledger.dayKey !== toDayKey(now)) {
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    current = { dayKey: toDayKey(now), todayKwh: 0, hourlyKwh: Array<number>(24).fill(0), yesterdayKwh: round(ledger.todayKwh, 2), lastTickAt: midnight };
    since = Math.max(since, midnight);
  }
  const elapsed = Math.min(Math.max(nowMs - since, 0), MAX_TICK_GAP_MS);
  const kwh = (Math.max(watts, 0) * elapsed) / MS_PER_HOUR / 1000;
  const hourlyKwh = [...current.hourlyKwh];
  hourlyKwh[now.getHours()] = round(hourlyKwh[now.getHours()] + kwh, 6);
  return { ...current, todayKwh: round(current.todayKwh + kwh, 6), hourlyKwh, lastTickAt: nowMs };
}

/** Percent difference versus yesterday's consumption at the same time of day. */
export function compareWithYesterday(ledger: EnergyLedger, now: Date): number {
  const dayFraction = (now.getHours() * 60 + now.getMinutes()) / 1440;
  const expected = ledger.yesterdayKwh * dayFraction;
  if (expected <= 0) return 0;
  return Math.round((ledger.todayKwh / expected - 1) * 100);
}

const SOLAR_PEAK_KW = 0.6;
const SUNRISE_HOUR = 6;
const DAYLIGHT_HOURS = 12;

/** Simulated rooftop solar generated so far today (half-sine between 06:00 and 18:00). */
export function estimateSolarKwh(now: Date): number {
  const hours = now.getHours() + now.getMinutes() / 60 - SUNRISE_HOUR;
  const elapsed = Math.min(Math.max(hours, 0), DAYLIGHT_HOURS);
  return round(((SOLAR_PEAK_KW * DAYLIGHT_HOURS) / Math.PI) * (1 - Math.cos((Math.PI * elapsed) / DAYLIGHT_HOURS)), 2);
}

const BATTERY_CAPACITY_KWH = 10;

export function batteryReserveHours(chargePercent: number, watts: number): number {
  if (watts <= 0) return Infinity;
  return round(((chargePercent / 100) * BATTERY_CAPACITY_KWH) / (watts / 1000), 1);
}
