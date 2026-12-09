import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { NOVA_TRACKS } from "@/features/music/musicTracks";
import { applyScenePreset } from "@/features/scenes/scenePresets";
import { createInitialHomeState } from "@/store/homeDefaults";
import { HOME_SCHEMA_VERSION, restorePersistedHome } from "@/store/homePersistence";
import { allDoors, allRooms, type HomeDeviceState, type LightingState } from "@/types/home";
import type { ClimateMode, DoorId, RoomId, SceneId, SecurityMode } from "@/types/nova";
import { clamp } from "@/utils/numbers";

export type { LightingState } from "@/types/home";

interface SmartHomeState extends HomeDeviceState {
  /** Latest outdoor reading from the weather service; drives climate effort. Not persisted. */
  outsideTemperature: number | null;
}

export interface SmartHomeActions {
  /** Room-scoped device actions apply to the whole home when `room` is omitted. */
  setLightsPower: (isOn: boolean, room?: RoomId) => void;
  setBrightness: (brightness: number, room?: RoomId) => void;
  setBlinds: (openPercent: number, room?: RoomId) => void;
  setTemperature: (temperature: number, room?: RoomId) => void;
  setClimateMode: (mode: ClimateMode) => void;
  setMusicPlaying: (isPlaying: boolean) => void;
  toggleMusic: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setMusicProgress: (seconds: number) => void;
  selectTrack: (trackId: string) => void;
  nextTrack: () => void;
  /** End-of-track advance from the player; not a user change, so the scene stays active. */
  autoAdvanceTrack: () => void;
  previousTrack: () => void;
  armSecurity: (mode?: SecurityMode) => void;
  disarmSecurity: () => void;
  /** Choosing a security profile arms the alarm with it. */
  setSecurityMode: (mode: SecurityMode) => void;
  setDoorLocked: (door: DoorId, locked: boolean) => void;
  lockAllDoors: () => void;
  activateScene: (scene: SceneId) => void;
  setOutsideTemperature: (temperature: number | null) => void;
}

export type SmartHomeStore = SmartHomeState & SmartHomeActions;

const DEFAULT_ON_BRIGHTNESS = 60;

function mapRooms<T>(current: Record<RoomId, T>, room: RoomId | undefined, update: (value: T) => T): Record<RoomId, T> {
  if (room) return { ...current, [room]: update(current[room]) };
  return allRooms((id) => update(current[id]));
}

function adjacentTrack(currentTrackId: string, offset: number): string {
  const found = NOVA_TRACKS.findIndex((track) => track.id === currentTrackId);
  const index = found < 0 ? 0 : found;
  return NOVA_TRACKS[(index + offset + NOVA_TRACKS.length) % NOVA_TRACKS.length].id;
}

/** Any manual change means the home no longer matches the active scene. */
const manual = { activeScene: null } as const;

export const useSmartHomeStore = create<SmartHomeStore>()(
  persist(
    (set) => ({
      ...createInitialHomeState(),
      outsideTemperature: null,
      setLightsPower: (isOn, room) => set((state) => ({
        roomLights: mapRooms(state.roomLights, room, (light): LightingState => ({
          isOn,
          brightness: isOn && light.brightness === 0 ? DEFAULT_ON_BRIGHTNESS : light.brightness,
        })),
        ...manual,
      })),
      setBrightness: (brightness, room) => set((state) => {
        const value = clamp(Math.round(brightness), 0, 100);
        return { roomLights: mapRooms(state.roomLights, room, () => ({ isOn: value > 0, brightness: value })), ...manual };
      }),
      setBlinds: (openPercent, room) => set((state) => {
        const value = clamp(Math.round(openPercent), 0, 100);
        return { roomBlinds: mapRooms(state.roomBlinds, room, () => ({ openPercent: value })), ...manual };
      }),
      setTemperature: (temperature, room) => set((state) => {
        const value = clamp(Math.round(temperature), 16, 30);
        return { climate: { ...state.climate, roomTargets: mapRooms(state.climate.roomTargets, room, () => value) }, ...manual };
      }),
      setClimateMode: (mode) => set((state) => ({ climate: { ...state.climate, mode }, ...manual })),
      setMusicPlaying: (isPlaying) => set((state) => ({ music: { ...state.music, isPlaying }, ...manual })),
      toggleMusic: () => set((state) => ({ music: { ...state.music, isPlaying: !state.music.isPlaying }, ...manual })),
      setVolume: (volume) => set((state) => ({ music: { ...state.music, volume: clamp(Math.round(volume), 0, 100), muted: false }, ...manual })),
      toggleMute: () => set((state) => ({ music: { ...state.music, muted: !state.music.muted }, ...manual })),
      setMusicProgress: (progressSeconds) => set((state) => ({ music: { ...state.music, progressSeconds: Math.max(0, Math.round(progressSeconds)) } })),
      selectTrack: (currentTrackId) => set((state) => ({ music: { ...state.music, currentTrackId, progressSeconds: 0, isPlaying: true }, ...manual })),
      nextTrack: () => set((state) => ({ music: { ...state.music, currentTrackId: adjacentTrack(state.music.currentTrackId, 1), progressSeconds: 0 }, ...manual })),
      autoAdvanceTrack: () => set((state) => ({ music: { ...state.music, currentTrackId: adjacentTrack(state.music.currentTrackId, 1), progressSeconds: 0 } })),
      previousTrack: () => set((state) => ({ music: { ...state.music, currentTrackId: adjacentTrack(state.music.currentTrackId, -1), progressSeconds: 0 }, ...manual })),
      armSecurity: (mode) => set((state) => ({ security: { ...state.security, armed: true, mode: mode ?? state.security.mode }, ...manual })),
      disarmSecurity: () => set((state) => ({ security: { ...state.security, armed: false }, ...manual })),
      setSecurityMode: (mode) => set((state) => ({ security: { ...state.security, armed: true, mode }, ...manual })),
      setDoorLocked: (door, locked) => set((state) => ({ security: { ...state.security, doors: { ...state.security.doors, [door]: locked } }, ...manual })),
      lockAllDoors: () => set((state) => ({ security: { ...state.security, doors: allDoors(true) }, ...manual })),
      activateScene: (scene) => set((state) => applyScenePreset(state, scene)),
      setOutsideTemperature: (outsideTemperature) => set({ outsideTemperature }),
    }),
    {
      name: "nova-smart-home",
      version: HOME_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ roomLights, roomBlinds, climate, security, music, activeScene }): HomeDeviceState =>
        ({ roomLights, roomBlinds, climate, security, music, activeScene }),
      migrate: (persisted, version) => restorePersistedHome(persisted, version, createInitialHomeState()),
      merge: (persisted, current) => ({ ...current, ...restorePersistedHome(persisted, HOME_SCHEMA_VERSION, createInitialHomeState()) }),
    },
  ),
);

export const selectLivingRoomLights = (state: SmartHomeStore) => state.roomLights["living-room"];
export const selectLivingRoomBlinds = (state: SmartHomeStore) => state.roomBlinds["living-room"];
