import type { ClimateMode, DoorId, RoomId, SceneId, SecurityMode } from "@/types/nova";

export const ROOM_IDS: RoomId[] = ["living-room", "bedroom", "kitchen", "studio", "terrace"];
export const DOOR_IDS: DoorId[] = ["front", "garage", "terrace", "studio"];

export interface LightingState { isOn: boolean; brightness: number; }
export interface BlindsState { openPercent: number; }

export interface ClimateState {
  mode: ClimateMode;
  roomTargets: Record<RoomId, number>;
}

export interface SecurityState {
  /** Whether the alarm is armed; `mode` is the profile used while armed. */
  armed: boolean;
  mode: SecurityMode;
  doors: Record<DoorId, boolean>;
  activeCameras: number;
  windowsClosed: boolean;
}

export interface MusicState {
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  currentTrackId: string;
  progressSeconds: number;
}

/** Everything a device in the simulated home can report. */
export interface HomeDeviceState {
  roomLights: Record<RoomId, LightingState>;
  roomBlinds: Record<RoomId, BlindsState>;
  climate: ClimateState;
  security: SecurityState;
  music: MusicState;
  activeScene: SceneId | null;
}

export function allRooms<T>(value: (room: RoomId) => T): Record<RoomId, T> {
  return Object.fromEntries(ROOM_IDS.map((room) => [room, value(room)])) as Record<RoomId, T>;
}

export function allDoors(locked: boolean): Record<DoorId, boolean> {
  return Object.fromEntries(DOOR_IDS.map((door) => [door, locked])) as Record<DoorId, boolean>;
}
