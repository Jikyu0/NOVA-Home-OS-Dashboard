import { create } from "zustand";
import { persist } from "zustand/middleware";
import { NOVA_TRACKS } from "@/features/music/musicTracks";
import type { ClimateMode, DoorId, RoomId, SceneId, SecurityMode } from "@/types/nova";
import { clamp } from "@/utils/numbers";

export interface LightingState { isOn: boolean; brightness: number; }
interface BlindsState { openPercent: number; }
interface ClimateState { targetTemperature: number; mode: ClimateMode; roomTargets: Record<RoomId, number>; }
interface SecurityState {
  allSecure: boolean;
  lockedDoors: number;
  activeCameras: number;
  windowsClosed: boolean;
  mode: SecurityMode;
  doors: Record<DoorId, boolean>;
}
interface MusicState {
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  currentTrackId: string;
  progressSeconds: number;
}

interface SmartHomeState {
  lights: LightingState;
  roomLights: Record<RoomId, LightingState>;
  blinds: BlindsState;
  roomBlinds: Record<RoomId, BlindsState>;
  climate: ClimateState;
  security: SecurityState;
  music: MusicState;
  activeScene: SceneId | null;
}

interface SmartHomeActions {
  setLightsPower: (isOn: boolean) => void;
  setBrightness: (brightness: number) => void;
  setRoomLightsPower: (room: RoomId, isOn: boolean) => void;
  setRoomBrightness: (room: RoomId, brightness: number) => void;
  setBlinds: (openPercent: number) => void;
  setRoomBlinds: (room: RoomId, openPercent: number) => void;
  setTemperature: (temperature: number, room?: RoomId) => void;
  setClimateMode: (mode: ClimateMode) => void;
  toggleMusic: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setMusicProgress: (seconds: number) => void;
  selectTrack: (trackId: string) => void;
  nextTrack: () => void;
  previousTrack: () => void;
  setSecurityMode: (mode: SecurityMode) => void;
  setDoorLocked: (door: DoorId, locked: boolean) => void;
  lockAllDoors: () => void;
  activateScene: (scene: SceneId) => void;
}

export type SmartHomeStore = SmartHomeState & SmartHomeActions;

const ROOM_LIGHT_DEFAULTS: Record<RoomId, LightingState> = {
  "living-room": { isOn: true, brightness: 68 }, bedroom: { isOn: true, brightness: 36 },
  kitchen: { isOn: true, brightness: 54 }, studio: { isOn: true, brightness: 62 }, terrace: { isOn: false, brightness: 0 },
};
const ROOM_BLIND_DEFAULTS: Record<RoomId, BlindsState> = {
  "living-room": { openPercent: 72 }, bedroom: { openPercent: 40 }, kitchen: { openPercent: 100 },
  studio: { openPercent: 68 }, terrace: { openPercent: 100 },
};

const INITIAL_STATE: SmartHomeState = {
  lights: ROOM_LIGHT_DEFAULTS["living-room"], roomLights: ROOM_LIGHT_DEFAULTS,
  blinds: ROOM_BLIND_DEFAULTS["living-room"], roomBlinds: ROOM_BLIND_DEFAULTS,
  climate: { targetTemperature: 22, mode: "auto", roomTargets: { "living-room": 22, bedroom: 21, kitchen: 22, studio: 20, terrace: 24 } },
  security: { allSecure: true, lockedDoors: 4, activeCameras: 3, windowsClosed: true, mode: "home", doors: { front: true, garage: true, terrace: true, studio: true } },
  music: { isPlaying: true, volume: 58, muted: false, currentTrackId: NOVA_TRACKS[0].id, progressSeconds: 84 },
  activeScene: null,
};

const SCENE_PRESETS: Record<SceneId, { brightness: number; blinds: number; temperature: number; mode: ClimateMode }> = {
  morning: { brightness: 80, blinds: 100, temperature: 22, mode: "auto" },
  relax: { brightness: 45, blinds: 65, temperature: 22, mode: "auto" },
  movie: { brightness: 15, blinds: 0, temperature: 21, mode: "auto" },
  sleep: { brightness: 0, blinds: 0, temperature: 20, mode: "eco" },
};

function securityWithDoors(security: SecurityState, doors: Record<DoorId, boolean>): SecurityState {
  const lockedDoors = Object.values(doors).filter(Boolean).length;
  return { ...security, doors, lockedDoors, allSecure: lockedDoors === 4 && security.windowsClosed };
}

function adjacentTrack(currentTrackId: string, offset: number): string {
  const found = NOVA_TRACKS.findIndex((track) => track.id === currentTrackId);
  const index = found < 0 ? 0 : found;
  return NOVA_TRACKS[(index + offset + NOVA_TRACKS.length) % NOVA_TRACKS.length].id;
}

export const useSmartHomeStore = create<SmartHomeStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,
      setLightsPower: (isOn) => set((state) => {
        const lights = { isOn, brightness: isOn && state.lights.brightness === 0 ? 60 : state.lights.brightness };
        return { lights, roomLights: { ...state.roomLights, "living-room": lights }, activeScene: null };
      }),
      setBrightness: (brightness) => set((state) => {
        const value = clamp(Math.round(brightness), 0, 100);
        const lights = { brightness: value, isOn: value > 0 };
        return { lights, roomLights: { ...state.roomLights, "living-room": lights }, activeScene: null };
      }),
      setRoomLightsPower: (room, isOn) => set((state) => {
        const current = room === "living-room" ? state.lights : state.roomLights[room];
        const lights = { isOn, brightness: isOn && current.brightness === 0 ? 60 : current.brightness };
        return { lights: room === "living-room" ? lights : state.lights, roomLights: { ...state.roomLights, [room]: lights }, activeScene: null };
      }),
      setRoomBrightness: (room, brightness) => set((state) => {
        const value = clamp(Math.round(brightness), 0, 100);
        const lights = { isOn: value > 0, brightness: value };
        return { lights: room === "living-room" ? lights : state.lights, roomLights: { ...state.roomLights, [room]: lights }, activeScene: null };
      }),
      setBlinds: (openPercent) => set((state) => {
        const blinds = { openPercent: clamp(Math.round(openPercent), 0, 100) };
        return { blinds, roomBlinds: { ...state.roomBlinds, "living-room": blinds }, activeScene: null };
      }),
      setRoomBlinds: (room, openPercent) => set((state) => {
        const blinds = { openPercent: clamp(Math.round(openPercent), 0, 100) };
        return { blinds: room === "living-room" ? blinds : state.blinds, roomBlinds: { ...state.roomBlinds, [room]: blinds }, activeScene: null };
      }),
      setTemperature: (temperature, room = "living-room") => set((state) => {
        const targetTemperature = clamp(Math.round(temperature), 16, 30);
        return { climate: { ...state.climate, targetTemperature: room === "living-room" ? targetTemperature : state.climate.targetTemperature, roomTargets: { ...state.climate.roomTargets, [room]: targetTemperature } }, activeScene: null };
      }),
      setClimateMode: (mode) => set((state) => ({ climate: { ...state.climate, mode }, activeScene: null })),
      toggleMusic: () => set((state) => ({ music: { ...state.music, isPlaying: !state.music.isPlaying } })),
      setVolume: (volume) => set((state) => ({ music: { ...state.music, volume: clamp(Math.round(volume), 0, 100), muted: false } })),
      toggleMute: () => set((state) => ({ music: { ...state.music, muted: !state.music.muted } })),
      setMusicProgress: (progressSeconds) => set((state) => ({ music: { ...state.music, progressSeconds: Math.max(0, Math.round(progressSeconds)) } })),
      selectTrack: (currentTrackId) => set((state) => ({ music: { ...state.music, currentTrackId, progressSeconds: 0, isPlaying: true } })),
      nextTrack: () => set((state) => ({ music: { ...state.music, currentTrackId: adjacentTrack(state.music.currentTrackId, 1), progressSeconds: 0 } })),
      previousTrack: () => set((state) => ({ music: { ...state.music, currentTrackId: adjacentTrack(state.music.currentTrackId, -1), progressSeconds: 0 } })),
      setSecurityMode: (mode) => set((state) => ({ security: { ...state.security, mode } })),
      setDoorLocked: (door, locked) => set((state) => ({ security: securityWithDoors(state.security, { ...state.security.doors, [door]: locked }) })),
      lockAllDoors: () => set((state) => ({ security: securityWithDoors(state.security, { front: true, garage: true, terrace: true, studio: true }) })),
      activateScene: (scene) => set((state) => {
        const preset = SCENE_PRESETS[scene];
        const lights = { isOn: preset.brightness > 0, brightness: preset.brightness };
        const blinds = { openPercent: preset.blinds };
        return {
          lights, roomLights: { ...state.roomLights, "living-room": lights },
          blinds, roomBlinds: { ...state.roomBlinds, "living-room": blinds },
          climate: { ...state.climate, targetTemperature: preset.temperature, mode: preset.mode, roomTargets: { ...state.climate.roomTargets, "living-room": preset.temperature } },
          security: scene === "sleep" ? { ...state.security, mode: "night" } : state.security,
          activeScene: scene,
        };
      }),
    }),
    {
      name: "nova-smart-home", version: 1,
      merge: (persistedState, currentState) => {
        const saved = persistedState as Partial<SmartHomeState>;
        return {
          ...currentState, ...saved,
          lights: { ...currentState.lights, ...saved.lights },
          roomLights: { ...currentState.roomLights, ...saved.roomLights, "living-room": { ...currentState.lights, ...saved.lights } },
          blinds: { ...currentState.blinds, ...saved.blinds },
          roomBlinds: { ...currentState.roomBlinds, ...saved.roomBlinds, "living-room": { ...currentState.blinds, ...saved.blinds } },
          climate: { ...currentState.climate, ...saved.climate, roomTargets: { ...currentState.climate.roomTargets, ...saved.climate?.roomTargets } },
          security: { ...currentState.security, ...saved.security, doors: { ...currentState.security.doors, ...saved.security?.doors } },
          music: { ...currentState.music, ...saved.music },
        };
      },
    },
  ),
);
