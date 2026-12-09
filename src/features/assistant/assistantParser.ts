import type { ClimateMode, RoomId, SceneId, SecurityMode } from "@/types/nova";

export type AssistantIntent =
  | { kind: "scene"; scene: SceneId }
  | { kind: "lights-power"; isOn: boolean; room?: RoomId }
  | { kind: "lights-level"; brightness: number; room?: RoomId }
  | { kind: "lights-adjust"; delta: number; room?: RoomId }
  | { kind: "temperature"; value: number; room?: RoomId }
  | { kind: "temperature-adjust"; delta: number; room?: RoomId }
  | { kind: "climate-mode"; mode: ClimateMode }
  | { kind: "blinds"; openPercent: number; room?: RoomId }
  | { kind: "lock-doors" }
  | { kind: "unlock-door" }
  | { kind: "arm"; mode?: SecurityMode }
  | { kind: "disarm" }
  | { kind: "music-play" }
  | { kind: "music-pause" }
  | { kind: "music-next" }
  | { kind: "music-previous" }
  | { kind: "volume"; value: number }
  | { kind: "energy-query" }
  | { kind: "security-query" }
  | { kind: "unknown" };

const ROOM_PATTERNS: Array<[RoomId, RegExp]> = [
  ["living-room", /\b(living ?room|lounge)\b/u],
  ["bedroom", /\bbed ?room\b/u],
  ["kitchen", /\bkitchen\b/u],
  ["studio", /\b(studio|office)\b/u],
  ["terrace", /\b(terrace|patio|balcony)\b/u],
];

const SCENE_PATTERNS: Array<[SceneId, RegExp]> = [
  ["sleep", /\b(good ?night|bed ?time|sleep)\b/u],
  ["morning", /\b(good morning|morning)\b/u],
  ["movie", /\b(movie|cinema|film)\b/u],
  ["relax", /\b(relax|relaxing|chill)\b/u],
];

const has = (text: string, pattern: RegExp) => pattern.test(text);

function findRoom(text: string): RoomId | undefined {
  return ROOM_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0];
}

function findNumber(text: string): number | null {
  const match = text.match(/(\d{1,3})(?:\s*(?:%|percent|degrees?|°))?/u);
  return match ? Number(match[1]) : null;
}

const withRoom = <T extends object>(intent: T, room: RoomId | undefined) => (room ? { ...intent, room } : intent);

function isQuestion(text: string): boolean {
  return text.endsWith("?") || has(text, /^(is|are|am|did|do|have|has|what|whats|what's|how|which|tell me)\b/u);
}

function parseQuery(text: string): AssistantIntent | null {
  if (has(text, /\b(energy|kwh|electricity|consumption|usage)\b/u) || (has(text, /\bpower\b/u) && isQuestion(text))) {
    return { kind: "energy-query" };
  }
  if (isQuestion(text) && has(text, /\b(secure|safe|locked|lock|alarm|armed|doors?)\b/u)) return { kind: "security-query" };
  return null;
}

function parseSecurity(text: string): AssistantIntent | null {
  if (has(text, /\bunlock\b/u)) return { kind: "unlock-door" };
  if (has(text, /\block\b/u)) return { kind: "lock-doors" };
  const alarm = has(text, /\b(alarm|security)\b/u);
  if (has(text, /\bdisarm\b/u) || (alarm && has(text, /\b(off|disable|deactivate)\b/u))) return { kind: "disarm" };
  if (has(text, /\barm\b/u) || alarm) {
    const mode = (["away", "night", "home"] as const).find((item) => text.includes(item));
    return mode ? { kind: "arm", mode } : { kind: "arm" };
  }
  return null;
}

function parseClimateMode(text: string): AssistantIntent | null {
  const mode = text.match(/\b(heat|cool|auto|eco)\b/u)?.[1] as ClimateMode | undefined;
  if (mode && has(text, /\b(mode|climate|thermostat|ac|hvac)\b/u)) return { kind: "climate-mode", mode };
  return null;
}

function parseMusic(text: string): AssistantIntent | null {
  const musicWords = has(text, /\b(music|songs?|tracks?|playlist|audio|tunes?)\b/u);
  const otherDevice = has(text, /\b(lights?|lamps?|blinds?|shades?|curtains?)\b/u);
  if (has(text, /\bvolume\b/u)) {
    const value = findNumber(text);
    if (value !== null) return { kind: "volume", value };
  }
  if (otherDevice) return null;
  if (has(text, /\b(next|skip)\b/u)) return { kind: "music-next" };
  if (has(text, /\b(previous|last song|go back)\b/u)) return { kind: "music-previous" };
  if (has(text, /\b(pause|stop|mute)\b/u) || (musicWords && has(text, /\boff\b/u))) return { kind: "music-pause" };
  if (has(text, /^(play|resume)\b/u) || (musicWords && has(text, /\b(play|resume|start|on)\b/u))) return { kind: "music-play" };
  return null;
}

function parseBlinds(text: string, room: RoomId | undefined): AssistantIntent | null {
  if (!has(text, /\b(blinds?|shades?|curtains?)\b/u)) return null;
  const value = findNumber(text);
  if (value !== null) return withRoom({ kind: "blinds" as const, openPercent: value }, room);
  if (has(text, /\b(close|shut|lower)\b/u)) return withRoom({ kind: "blinds" as const, openPercent: 0 }, room);
  if (has(text, /\bhalf\b/u)) return withRoom({ kind: "blinds" as const, openPercent: 50 }, room);
  return withRoom({ kind: "blinds" as const, openPercent: 100 }, room);
}

function parseTemperature(text: string, room: RoomId | undefined): AssistantIntent | null {
  if (has(text, /\b(too cold|chilly|warmer|warm (it )?up|heat (it )?up|turn up the heat)\b/u)) return withRoom({ kind: "temperature-adjust" as const, delta: 1 }, room);
  if (has(text, /\b(too (hot|warm)|cooler|cool (it )?down)\b/u)) return withRoom({ kind: "temperature-adjust" as const, delta: -1 }, room);
  if (!has(text, /(temperature|thermostat|degrees?|°|heating|climate)/u)) return null;
  const value = findNumber(text);
  return value === null ? null : withRoom({ kind: "temperature" as const, value }, room);
}

function parseLights(text: string, room: RoomId | undefined): AssistantIntent | null {
  if (!has(text, /\b(lights?|lamps?|lighting|brightness|dim|brighten|brighter)\b/u)) return null;
  const value = findNumber(text);
  if (value !== null) return withRoom({ kind: "lights-level" as const, brightness: value }, room);
  if (has(text, /\boff\b/u)) return withRoom({ kind: "lights-power" as const, isOn: false }, room);
  if (has(text, /\bdim\b/u)) return withRoom({ kind: "lights-adjust" as const, delta: -20 }, room);
  if (has(text, /\b(brighten|brighter)\b/u)) return withRoom({ kind: "lights-adjust" as const, delta: 20 }, room);
  return withRoom({ kind: "lights-power" as const, isOn: true }, room);
}

/** Maps a natural-language command onto a single structured intent. */
export function parseAssistantCommand(raw: string): AssistantIntent {
  const text = raw.trim().toLowerCase().replace(/[’]/gu, "'").replace(/[.!,]/gu, " ").replace(/\s+/gu, " ").trim();
  if (!text) return { kind: "unknown" };

  const query = parseQuery(text);
  if (query) return query;

  const scene = SCENE_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0];
  if (scene) return { kind: "scene", scene };

  const room = findRoom(text);
  return parseSecurity(text)
    ?? parseClimateMode(text)
    ?? parseMusic(text)
    ?? parseBlinds(text, room)
    ?? parseTemperature(text, room)
    ?? parseLights(text, room)
    ?? { kind: "unknown" };
}
