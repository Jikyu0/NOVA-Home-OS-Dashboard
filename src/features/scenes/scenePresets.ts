import { allDoors, allRooms, type HomeDeviceState } from "@/types/home";
import type { ClimateMode, RoomId, SceneId, SecurityMode } from "@/types/nova";

export interface ScenePreset {
  label: string;
  lights: Record<RoomId, number>;
  blinds: Record<RoomId, number>;
  climate: { mode: ClimateMode; target: number; overrides?: Partial<Record<RoomId, number>> };
  music: { isPlaying: boolean; trackId?: string; volume?: number };
  /** When set, the alarm is armed with this profile (and doors locked if requested). */
  security?: { mode: SecurityMode; lockDoors: boolean };
}

const uniform = (value: number) => allRooms(() => value);

export const SCENE_PRESETS: Record<SceneId, ScenePreset> = {
  morning: {
    label: "Morning",
    lights: { "living-room": 80, bedroom: 70, kitchen: 85, studio: 75, terrace: 0 },
    blinds: uniform(100),
    climate: { mode: "auto", target: 22 },
    music: { isPlaying: true, trackId: "soft-focus", volume: 40 },
    security: { mode: "home", lockDoors: false },
  },
  relax: {
    label: "Relax",
    lights: { "living-room": 45, bedroom: 30, kitchen: 35, studio: 20, terrace: 25 },
    blinds: { "living-room": 65, bedroom: 50, kitchen: 80, studio: 65, terrace: 100 },
    climate: { mode: "auto", target: 22 },
    music: { isPlaying: true, trackId: "golden-hour", volume: 35 },
  },
  movie: {
    label: "Movie",
    lights: { "living-room": 15, bedroom: 0, kitchen: 10, studio: 0, terrace: 0 },
    blinds: { "living-room": 0, bedroom: 0, kitchen: 30, studio: 0, terrace: 50 },
    climate: { mode: "auto", target: 21 },
    music: { isPlaying: false },
  },
  sleep: {
    label: "Sleep",
    lights: uniform(0),
    blinds: uniform(0),
    climate: { mode: "eco", target: 20, overrides: { bedroom: 19 } },
    music: { isPlaying: false },
    security: { mode: "night", lockDoors: true },
  },
};

/** Applies a scene to every device in one pure state transition. */
export function applyScenePreset(state: HomeDeviceState, scene: SceneId): HomeDeviceState {
  const preset = SCENE_PRESETS[scene];
  const { music, security } = preset;
  return {
    ...state,
    roomLights: allRooms((room) => {
      const brightness = preset.lights[room];
      return brightness > 0 ? { isOn: true, brightness } : { isOn: false, brightness: state.roomLights[room].brightness };
    }),
    roomBlinds: allRooms((room) => ({ openPercent: preset.blinds[room] })),
    climate: {
      mode: preset.climate.mode,
      roomTargets: allRooms((room) => preset.climate.overrides?.[room] ?? preset.climate.target),
    },
    music: {
      ...state.music,
      isPlaying: music.isPlaying,
      volume: music.volume ?? state.music.volume,
      muted: music.isPlaying ? false : state.music.muted,
      ...(music.trackId && music.trackId !== state.music.currentTrackId ? { currentTrackId: music.trackId, progressSeconds: 0 } : {}),
    },
    security: security
      ? { ...state.security, armed: true, mode: security.mode, doors: security.lockDoors ? allDoors(true) : state.security.doors }
      : state.security,
    activeScene: scene,
  };
}

/** Human-readable summary of what a scene changes, for the assistant and notifications. */
export function describeScene(scene: SceneId): string[] {
  const preset = SCENE_PRESETS[scene];
  const living = preset.lights["living-room"];
  const blinds = preset.blinds["living-room"];
  const details = [
    `Lights — ${living > 0 ? `${living}%` : "Off"}`,
    `Blinds — ${blinds === 0 ? "Closed" : blinds === 100 ? "Open" : `${blinds}%`}`,
    `Climate — ${preset.climate.target}° ${preset.climate.mode}`,
    `Music — ${preset.music.isPlaying ? "Playing" : "Paused"}`,
  ];
  if (preset.security) details.push(`Security — ${preset.security.mode}${preset.security.lockDoors ? ", doors locked" : ""}`);
  return details;
}
