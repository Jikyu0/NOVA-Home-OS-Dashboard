import { describe, expect, it } from "vitest";
import { createInitialHomeState } from "@/store/homeDefaults";
import { HOME_SCHEMA_VERSION, restorePersistedHome } from "@/store/homePersistence";

const defaults = createInitialHomeState();

describe("restorePersistedHome", () => {
  it("keeps valid saved device state", () => {
    const saved = { ...defaults, roomLights: { ...defaults.roomLights, kitchen: { isOn: false, brightness: 12 } }, activeScene: "movie" };
    const restored = restorePersistedHome(saved, HOME_SCHEMA_VERSION, defaults);
    expect(restored.roomLights.kitchen).toEqual({ isOn: false, brightness: 12 });
    expect(restored.activeScene).toBe("movie");
  });

  it("falls back to defaults for garbage instead of crashing", () => {
    expect(restorePersistedHome(null, HOME_SCHEMA_VERSION, defaults)).toEqual(defaults);
    expect(restorePersistedHome("oops", 0, defaults)).toEqual(defaults);
    const restored = restorePersistedHome({ roomLights: { kitchen: { isOn: "yes", brightness: 900 } }, climate: 42, activeScene: "party" }, HOME_SCHEMA_VERSION, defaults);
    expect(restored.roomLights.kitchen).toEqual(defaults.roomLights.kitchen);
    expect(restored.climate).toEqual(defaults.climate);
    expect(restored.activeScene).toBeNull();
  });

  it("migrates the version 1 shape (single living-room lights and allSecure flags)", () => {
    const v1 = {
      lights: { isOn: true, brightness: 33 },
      roomLights: { bedroom: { isOn: false, brightness: 10 } },
      blinds: { openPercent: 20 },
      climate: { targetTemperature: 25, mode: "cool", roomTargets: { studio: 19 } },
      security: { allSecure: false, lockedDoors: 3, mode: "away", doors: { front: false } },
      music: { isPlaying: false, volume: 12 },
    };
    const restored = restorePersistedHome(v1, 1, defaults);
    expect(restored.roomLights["living-room"]).toEqual({ isOn: true, brightness: 33 });
    expect(restored.roomLights.bedroom).toEqual({ isOn: false, brightness: 10 });
    expect(restored.roomBlinds["living-room"].openPercent).toBe(20);
    expect(restored.climate.mode).toBe("cool");
    expect(restored.climate.roomTargets["living-room"]).toBe(25);
    expect(restored.climate.roomTargets.studio).toBe(19);
    expect(restored.security.mode).toBe("away");
    expect(restored.security.doors.front).toBe(false);
    expect(restored.security.doors.garage).toBe(true);
    expect(restored.music.volume).toBe(12);
    expect(restored.music.isPlaying).toBe(false);
  });
});
