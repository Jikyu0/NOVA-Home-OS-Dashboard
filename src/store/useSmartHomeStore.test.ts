import { beforeEach, describe, expect, it } from "vitest";
import { createInitialHomeState } from "@/store/homeDefaults";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import { ROOM_IDS } from "@/types/home";

const store = () => useSmartHomeStore.getState();

beforeEach(() => {
  localStorage.clear();
  useSmartHomeStore.setState(createInitialHomeState());
});

describe("scenes", () => {
  it("applies the Movie preset across lights, blinds, climate and music at once", () => {
    store().setMusicPlaying(true);
    store().activateScene("movie");
    const state = store();
    expect(state.activeScene).toBe("movie");
    expect(state.roomLights["living-room"]).toEqual({ isOn: true, brightness: 15 });
    expect(state.roomLights.bedroom.isOn).toBe(false);
    expect(state.roomBlinds["living-room"].openPercent).toBe(0);
    expect(state.climate.roomTargets["living-room"]).toBe(21);
    expect(state.music.isPlaying).toBe(false);
  });

  it("Sleep turns every light off, closes blinds, arms night mode and locks every door", () => {
    store().setDoorLocked("front", false);
    store().disarmSecurity();
    store().activateScene("sleep");
    const state = store();
    for (const room of ROOM_IDS) {
      expect(state.roomLights[room].isOn).toBe(false);
      expect(state.roomBlinds[room].openPercent).toBe(0);
    }
    expect(state.climate.mode).toBe("eco");
    expect(state.security.armed).toBe(true);
    expect(state.security.mode).toBe("night");
    expect(Object.values(state.security.doors).every(Boolean)).toBe(true);
    expect(state.music.isPlaying).toBe(false);
  });

  it("Morning opens the blinds and starts music", () => {
    store().setMusicPlaying(false);
    store().activateScene("morning");
    const state = store();
    expect(state.roomBlinds.kitchen.openPercent).toBe(100);
    expect(state.roomLights["living-room"].brightness).toBe(80);
    expect(state.music.isPlaying).toBe(true);
  });

  it.each([
    ["brightness", () => store().setBrightness(30, "kitchen")],
    ["light power", () => store().setLightsPower(false)],
    ["blinds", () => store().setBlinds(50, "living-room")],
    ["temperature", () => store().setTemperature(24, "bedroom")],
    ["climate mode", () => store().setClimateMode("heat")],
    ["music", () => store().toggleMusic()],
    ["volume", () => store().setVolume(20)],
    ["door lock", () => store().setDoorLocked("garage", false)],
    ["alarm", () => store().disarmSecurity()],
  ])("a manual %s change clears the active scene", (_label, change) => {
    store().activateScene("relax");
    change();
    expect(store().activeScene).toBeNull();
  });

  it("music progress ticks and automatic track changes do not clear the active scene", () => {
    store().activateScene("relax");
    const track = store().music.currentTrackId;
    store().setMusicProgress(12);
    store().autoAdvanceTrack();
    expect(store().music.currentTrackId).not.toBe(track);
    expect(store().activeScene).toBe("relax");
  });
});

describe("device actions", () => {
  it("without a room, lights apply to the whole home", () => {
    store().setBrightness(40);
    for (const room of ROOM_IDS) expect(store().roomLights[room]).toEqual({ isOn: true, brightness: 40 });
    store().setLightsPower(false);
    for (const room of ROOM_IDS) expect(store().roomLights[room].isOn).toBe(false);
  });

  it("turning a light on at 0% restores a usable brightness", () => {
    store().setBrightness(0, "studio");
    store().setLightsPower(true, "studio");
    expect(store().roomLights.studio).toEqual({ isOn: true, brightness: 60 });
  });

  it("brightness and temperature are clamped", () => {
    store().setBrightness(140, "kitchen");
    store().setTemperature(5, "kitchen");
    expect(store().roomLights.kitchen.brightness).toBe(100);
    expect(store().climate.roomTargets.kitchen).toBe(16);
  });

  it("without a room, temperature and blinds apply to every room", () => {
    store().setTemperature(21);
    store().setBlinds(0);
    for (const room of ROOM_IDS) {
      expect(store().climate.roomTargets[room]).toBe(21);
      expect(store().roomBlinds[room].openPercent).toBe(0);
    }
  });

  it("play and pause are explicit", () => {
    store().setMusicPlaying(false);
    expect(store().music.isPlaying).toBe(false);
    store().setMusicPlaying(true);
    expect(store().music.isPlaying).toBe(true);
  });
});

describe("security", () => {
  it("arms with a mode and disarms", () => {
    store().armSecurity("away");
    expect(store().security).toMatchObject({ armed: true, mode: "away" });
    store().disarmSecurity();
    expect(store().security.armed).toBe(false);
  });

  it("locks and unlocks individual doors and locks them all", () => {
    store().setDoorLocked("front", false);
    expect(store().security.doors.front).toBe(false);
    store().lockAllDoors();
    expect(Object.values(store().security.doors).every(Boolean)).toBe(true);
  });
});
