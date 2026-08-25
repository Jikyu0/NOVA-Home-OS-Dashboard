import type { SceneId, SecurityMode } from "@/types/nova";
import { clamp } from "@/utils/numbers";

export interface AssistantActions {
  activateScene: (scene: SceneId) => void;
  setBrightness: (value: number) => void;
  setBlinds: (value: number) => void;
  setTemperature: (value: number) => void;
  lockAllDoors: () => void;
  setSecurityMode: (mode: SecurityMode) => void;
  toggleMusic: () => void;
}

export interface AssistantResult { message: string; details: string[]; tone: "info" | "success"; }

const SCENE_DETAILS: Record<SceneId, string[]> = {
  morning: ["Lights — 80%", "Blinds — Open", "Temperature — 22°"],
  relax: ["Lights — 45%", "Blinds — 65%", "Temperature — 22°"],
  movie: ["Lights — 15%", "Blinds — Closed", "Temperature — 21°"],
  sleep: ["Lights — Off", "Blinds — Closed", "Temperature — 20°", "Security — Night"],
};

export function getAssistantSuggestions(activeScene: SceneId | null, allSecure: boolean): string[] {
  const suggestions = activeScene === "movie"
    ? ["Activate Relax mode", "Set lights to 30%"]
    : ["Activate Movie mode", "Set temperature to 21°"];
  if (!allSecure) suggestions.push("Lock all doors");
  else suggestions.push("Open blinds to 80%");
  return suggestions;
}

export function runAssistantCommand(rawCommand: string, actions: AssistantActions): AssistantResult {
  const command = rawCommand.trim().toLowerCase();
  const explicitSleep = command.includes("good night") || command.includes("bedtime");
  const scene = explicitSleep ? "sleep" : (["morning", "relax", "movie", "sleep"] as const).find((item) => command.includes(item));
  if (scene) {
    actions.activateScene(scene);
    return { message: `${scene[0].toUpperCase()}${scene.slice(1)} mode activated.`, details: SCENE_DETAILS[scene], tone: "success" };
  }

  if (command.includes("lock") && (command.includes("door") || command.includes("home"))) {
    actions.lockAllDoors();
    return { message: "All doors are locked.", details: ["Security — All secure"], tone: "success" };
  }

  const securityMode = (["away", "home", "night"] as const).find((mode) => command.includes(mode));
  if (command.includes("security") && securityMode) {
    actions.setSecurityMode(securityMode);
    return { message: `Security set to ${securityMode} mode.`, details: [`Security — ${securityMode}`], tone: "success" };
  }

  if ((command.includes("play") || command.includes("pause")) && command.includes("music")) {
    actions.toggleMusic();
    return { message: `Music ${command.includes("pause") ? "paused" : "resumed"}.`, details: ["Living Room audio updated"], tone: "success" };
  }

  const rawNumber = command.match(/(\d{1,3})\s*%?/u)?.[1];
  const percent = rawNumber ? clamp(Number(rawNumber), 0, 100) : null;
  if (command.includes("light") || command.includes("dim")) {
    const value = percent ?? 30;
    actions.setBrightness(value);
    return { message: `Living Room lights set to ${value}%.`, details: [`Lights — ${value}%`], tone: "success" };
  }
  if (command.includes("blind")) {
    const value = command.includes("close") ? 0 : command.includes("open") && percent === null ? 100 : percent ?? 100;
    actions.setBlinds(value);
    return { message: `Blinds adjusted to ${value}% open.`, details: [`Blinds — ${value}%`], tone: "success" };
  }
  if (command.includes("temperature") || command.includes("degrees")) {
    const value = clamp(Number(command.match(/\d{2}/u)?.[0] ?? 22), 16, 30);
    actions.setTemperature(value);
    return { message: `Temperature set to ${value}°.`, details: [`Climate — ${value}°`], tone: "success" };
  }
  return { message: "I can coordinate scenes, rooms, climate, music, and security.", details: ["Try “Good night” or “Lock all doors”"], tone: "info" };
}
