import { describe, expect, it } from "vitest";
import { getRoomDeviceStatus } from "@/features/rooms/roomDevices";
import { createInitialHomeState } from "@/store/homeDefaults";

const home = createInitialHomeState();

describe("getRoomDeviceStatus", () => {
  it("counts devices that are actually running in the living room", () => {
    const state = {
      ...home,
      roomLights: { ...home.roomLights, "living-room": { isOn: true, brightness: 50 } },
      roomBlinds: { ...home.roomBlinds, "living-room": { openPercent: 30 } },
      climate: { ...home.climate, roomTargets: { ...home.climate.roomTargets, "living-room": 22 } },
      music: { ...home.music, isPlaying: true },
    };
    const status = getRoomDeviceStatus(state, "living-room", 18);
    expect(status.total).toBe(5);
    expect(status.active).toBe(5);
    expect(status.devices.map((device) => device.kind)).toEqual(["lights", "blinds", "climate", "speaker", "camera"]);
  });

  it("drops the count as devices are switched off", () => {
    const state = {
      ...home,
      roomLights: { ...home.roomLights, "living-room": { isOn: false, brightness: 50 } },
      roomBlinds: { ...home.roomBlinds, "living-room": { openPercent: 0 } },
      climate: { ...home.climate, roomTargets: { ...home.climate.roomTargets, "living-room": 18 } },
      music: { ...home.music, isPlaying: false },
    };
    expect(getRoomDeviceStatus(state, "living-room", 18).active).toBe(1);
  });

  it("rooms without a speaker do not list one", () => {
    expect(getRoomDeviceStatus(home, "bedroom", 18).devices.some((device) => device.kind === "speaker")).toBe(false);
  });
});
