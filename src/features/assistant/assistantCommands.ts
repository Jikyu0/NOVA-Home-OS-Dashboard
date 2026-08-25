import type { SceneId } from "@/types/nova";
import { clamp } from "@/utils/numbers";

export interface AssistantActions {
  activateScene: (scene: SceneId) => void;
  setBrightness: (value: number) => void;
  setBlinds: (value: number) => void;
  setTemperature: (value: number) => void;
}

export interface AssistantResult {
  message: string;
  details: string[];
}

const SCENE_DETAILS: Record<SceneId, string[]> = {
  morning: ["Lights — 80%", "Blinds — Open", "Temperature — 22°"],
  relax: ["Lights — 45%", "Blinds — 65%", "Temperature — 22°"],
  movie: ["Lights — 15%", "Blinds — Closed", "Temperature — 21°"],
  sleep: ["Lights — Off", "Blinds — Closed", "Temperature — 20°"],
};

export const ASSISTANT_SUGGESTIONS = [
  "Activate Movie mode",
  "Dim the lights to 30%",
  "Set temperature to 21°",
] as const;

export function runAssistantCommand(
  rawCommand: string,
  actions: AssistantActions,
): AssistantResult {
  const command = rawCommand.trim().toLowerCase();
  const scene = (["morning", "relax", "movie", "sleep"] as const).find((item) =>
    command.includes(item),
  );

  if (scene) {
    actions.activateScene(scene);
    return {
      message: `${scene[0].toUpperCase()}${scene.slice(1)} mode activated.`,
      details: SCENE_DETAILS[scene],
    };
  }

  const percent = command.match(/(\d{1,3})\s*%?/u)?.[1];
  const parsedPercent = percent ? clamp(Number(percent), 0, 100) : null;

  if (command.includes("light") || command.includes("dim")) {
    const value = parsedPercent ?? 30;
    actions.setBrightness(value);
    return { message: `Living room lights set to ${value}%.`, details: [`Lights — ${value}%`] };
  }

  if (command.includes("blind")) {
    const value = command.includes("close") ? 0 : parsedPercent ?? 100;
    actions.setBlinds(value);
    return { message: `Blinds adjusted to ${value}% open.`, details: [`Blinds — ${value}%`] };
  }

  if (command.includes("temperature") || command.includes("degrees")) {
    const value = clamp(Number(command.match(/\d{2}/u)?.[0] ?? 22), 16, 30);
    actions.setTemperature(value);
    return { message: `Temperature set to ${value}°.`, details: [`Climate — ${value}°`] };
  }

  return {
    message: "I can adjust scenes, lights, blinds, and temperature in this preview.",
    details: ["Try “Activate Movie mode”"],
  };
}

