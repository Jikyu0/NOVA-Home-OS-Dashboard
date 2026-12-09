import { climateEffort } from "@/features/energy/energyModel";
import type { HomeDeviceState } from "@/types/home";
import type { RoomId } from "@/types/nova";

export type RoomDeviceKind = "lights" | "blinds" | "climate" | "speaker" | "camera";

/** Which simulated devices are installed in each room. */
export const ROOM_INVENTORY: Record<RoomId, RoomDeviceKind[]> = {
  "living-room": ["lights", "blinds", "climate", "speaker", "camera"],
  bedroom: ["lights", "blinds", "climate"],
  kitchen: ["lights", "blinds", "climate"],
  studio: ["lights", "blinds", "climate"],
  terrace: ["lights", "blinds", "climate", "camera"],
};

export interface RoomDevice { kind: RoomDeviceKind; active: boolean; }
export interface RoomDeviceStatus { devices: RoomDevice[]; active: number; total: number; }

type RoomInputs = Pick<HomeDeviceState, "roomLights" | "roomBlinds" | "climate" | "music">;

function isActive(kind: RoomDeviceKind, home: RoomInputs, room: RoomId, outside: number): boolean {
  if (kind === "lights") return home.roomLights[room].isOn;
  if (kind === "blinds") return home.roomBlinds[room].openPercent > 0;
  if (kind === "climate") return climateEffort(home.climate.roomTargets[room], outside, home.climate.mode) > 0;
  if (kind === "speaker") return home.music.isPlaying;
  return true;
}

/** Live device status for a room, derived from the shared home state. */
export function getRoomDeviceStatus(home: RoomInputs, room: RoomId, outsideTemperature: number): RoomDeviceStatus {
  const devices = ROOM_INVENTORY[room].map((kind) => ({ kind, active: isActive(kind, home, room, outsideTemperature) }));
  return { devices, active: devices.filter((device) => device.active).length, total: devices.length };
}
