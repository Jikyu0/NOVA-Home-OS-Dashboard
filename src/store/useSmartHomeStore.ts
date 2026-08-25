import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ClimateMode, SceneId } from "@/types/nova";
import { clamp } from "@/utils/numbers";

interface LightingState {
  isOn: boolean;
  brightness: number;
}

interface BlindsState {
  openPercent: number;
}

interface ClimateState {
  targetTemperature: number;
  mode: ClimateMode;
}

interface SecurityState {
  allSecure: boolean;
  lockedDoors: number;
  activeCameras: number;
}

interface MusicState {
  isPlaying: boolean;
  volume: number;
  track: string;
  artist: string;
  progress: number;
}

interface SmartHomeState {
  lights: LightingState;
  blinds: BlindsState;
  climate: ClimateState;
  security: SecurityState;
  music: MusicState;
  activeScene: SceneId | null;
}

interface SmartHomeActions {
  setLightsPower: (isOn: boolean) => void;
  setBrightness: (brightness: number) => void;
  setBlinds: (openPercent: number) => void;
  setTemperature: (temperature: number) => void;
  setClimateMode: (mode: ClimateMode) => void;
  toggleMusic: () => void;
  setVolume: (volume: number) => void;
  activateScene: (scene: SceneId) => void;
}

type SmartHomeStore = SmartHomeState & SmartHomeActions;

const INITIAL_STATE: SmartHomeState = {
  lights: { isOn: true, brightness: 68 },
  blinds: { openPercent: 72 },
  climate: { targetTemperature: 22, mode: "auto" },
  security: { allSecure: true, lockedDoors: 4, activeCameras: 3 },
  music: {
    isPlaying: true,
    volume: 58,
    track: "Midnight City",
    artist: "M83",
    progress: 34,
  },
  activeScene: null,
};

const SCENE_PRESETS: Record<SceneId, Pick<SmartHomeState, "lights" | "blinds" | "climate">> = {
  morning: {
    lights: { isOn: true, brightness: 80 },
    blinds: { openPercent: 100 },
    climate: { targetTemperature: 22, mode: "auto" },
  },
  relax: {
    lights: { isOn: true, brightness: 45 },
    blinds: { openPercent: 65 },
    climate: { targetTemperature: 22, mode: "auto" },
  },
  movie: {
    lights: { isOn: true, brightness: 15 },
    blinds: { openPercent: 0 },
    climate: { targetTemperature: 21, mode: "auto" },
  },
  sleep: {
    lights: { isOn: false, brightness: 0 },
    blinds: { openPercent: 0 },
    climate: { targetTemperature: 20, mode: "eco" },
  },
};

export const useSmartHomeStore = create<SmartHomeStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,
      setLightsPower: (isOn) =>
        set((state) => ({
          lights: {
            isOn,
            brightness: isOn && state.lights.brightness === 0 ? 60 : state.lights.brightness,
          },
          activeScene: null,
        })),
      setBrightness: (brightness) =>
        set({
          lights: {
            brightness: clamp(Math.round(brightness), 0, 100),
            isOn: brightness > 0,
          },
          activeScene: null,
        }),
      setBlinds: (openPercent) =>
        set({
          blinds: { openPercent: clamp(Math.round(openPercent), 0, 100) },
          activeScene: null,
        }),
      setTemperature: (temperature) =>
        set((state) => ({
          climate: {
            ...state.climate,
            targetTemperature: clamp(Math.round(temperature), 16, 30),
          },
          activeScene: null,
        })),
      setClimateMode: (mode) =>
        set((state) => ({
          climate: { ...state.climate, mode },
          activeScene: null,
        })),
      toggleMusic: () =>
        set((state) => ({
          music: { ...state.music, isPlaying: !state.music.isPlaying },
        })),
      setVolume: (volume) =>
        set((state) => ({
          music: { ...state.music, volume: clamp(Math.round(volume), 0, 100) },
        })),
      activateScene: (scene) =>
        set({ ...SCENE_PRESETS[scene], activeScene: scene }),
    }),
    {
      name: "nova-smart-home",
      version: 1,
    },
  ),
);

