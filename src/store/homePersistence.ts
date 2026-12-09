import { NOVA_TRACKS } from "@/features/music/musicTracks";
import { DOOR_IDS, ROOM_IDS, type HomeDeviceState, type LightingState } from "@/types/home";
import type { ClimateMode, SceneId, SecurityMode } from "@/types/nova";
import { clamp } from "@/utils/numbers";

/** Bump whenever the persisted shape changes; older payloads are migrated or discarded. */
export const HOME_SCHEMA_VERSION = 2;

type Loose = Record<string, unknown>;

const CLIMATE_MODES: ClimateMode[] = ["heat", "cool", "auto", "eco"];
const SECURITY_MODES: SecurityMode[] = ["home", "away", "night"];
const SCENES: SceneId[] = ["morning", "relax", "movie", "sleep"];

const isObject = (value: unknown): value is Loose => typeof value === "object" && value !== null && !Array.isArray(value);
const asObject = (value: unknown): Loose => (isObject(value) ? value : {});
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const pick = <T>(value: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(value as T) ? (value as T) : fallback);
const bool = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);
const percent = (value: unknown, fallback: number) => (isNumber(value) ? clamp(Math.round(value), 0, 100) : fallback);
const temperature = (value: unknown, fallback: number) => (isNumber(value) ? clamp(Math.round(value), 16, 30) : fallback);

function restoreLight(value: unknown, fallback: LightingState): LightingState {
  if (!isObject(value) || typeof value.isOn !== "boolean" || !isNumber(value.brightness)) return fallback;
  if (value.brightness < 0 || value.brightness > 100) return fallback;
  return { isOn: value.isOn, brightness: Math.round(value.brightness) };
}

/** Lifts the version 1 shape (living-room duplicated at the top level) into version 2. */
function migrateV1(saved: Loose): Loose {
  const climate = asObject(saved.climate);
  return {
    ...saved,
    roomLights: { ...asObject(saved.roomLights), ...(saved.lights ? { "living-room": saved.lights } : {}) },
    roomBlinds: { ...asObject(saved.roomBlinds), ...(saved.blinds ? { "living-room": saved.blinds } : {}) },
    climate: {
      ...climate,
      roomTargets: { ...asObject(climate.roomTargets), ...(isNumber(climate.targetTemperature) ? { "living-room": climate.targetTemperature } : {}) },
    },
  };
}

/**
 * Turns whatever was found in storage into a valid device state.
 * Every field is validated individually, so a corrupt value only resets itself.
 */
export function restorePersistedHome(persisted: unknown, version: number, defaults: HomeDeviceState): HomeDeviceState {
  if (!isObject(persisted)) return defaults;
  const saved = version < 2 ? migrateV1(persisted) : persisted;

  const lights = asObject(saved.roomLights);
  const blinds = asObject(saved.roomBlinds);
  const climate = asObject(saved.climate);
  const targets = asObject(climate.roomTargets);
  const security = asObject(saved.security);
  const doors = asObject(security.doors);
  const music = asObject(saved.music);
  const trackIds = NOVA_TRACKS.map((track) => track.id);

  const roomLights = { ...defaults.roomLights };
  const roomBlinds = { ...defaults.roomBlinds };
  const roomTargets = { ...defaults.climate.roomTargets };
  for (const room of ROOM_IDS) {
    roomLights[room] = restoreLight(lights[room], defaults.roomLights[room]);
    roomBlinds[room] = { openPercent: percent(asObject(blinds[room]).openPercent, defaults.roomBlinds[room].openPercent) };
    roomTargets[room] = temperature(targets[room], defaults.climate.roomTargets[room]);
  }
  const restoredDoors = { ...defaults.security.doors };
  for (const door of DOOR_IDS) restoredDoors[door] = bool(doors[door], defaults.security.doors[door]);

  return {
    roomLights,
    roomBlinds,
    climate: { mode: pick(climate.mode, CLIMATE_MODES, defaults.climate.mode), roomTargets },
    security: {
      ...defaults.security,
      armed: bool(security.armed, defaults.security.armed),
      mode: pick(security.mode, SECURITY_MODES, defaults.security.mode),
      doors: restoredDoors,
    },
    music: {
      isPlaying: bool(music.isPlaying, defaults.music.isPlaying),
      volume: percent(music.volume, defaults.music.volume),
      muted: bool(music.muted, defaults.music.muted),
      currentTrackId: pick(music.currentTrackId, trackIds, defaults.music.currentTrackId),
      progressSeconds: isNumber(music.progressSeconds) && music.progressSeconds >= 0 ? Math.round(music.progressSeconds) : defaults.music.progressSeconds,
    },
    activeScene: pick<SceneId | null>(saved.activeScene, SCENES, null),
  };
}
