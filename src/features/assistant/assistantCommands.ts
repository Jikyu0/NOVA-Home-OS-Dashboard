import { parseAssistantCommand, type AssistantIntent } from "@/features/assistant/assistantParser";
import { ROOM_NAMES } from "@/features/rooms/roomsData";
import { describeScene, SCENE_PRESETS } from "@/features/scenes/scenePresets";
import { getSecuritySummary } from "@/features/security/securitySummary";
import type { SmartHomeActions } from "@/store/useSmartHomeStore";
import type { HomeDeviceState } from "@/types/home";
import type { RoomId, SceneId } from "@/types/nova";
import { clamp } from "@/utils/numbers";

export type AssistantActions = Pick<SmartHomeActions,
  | "activateScene" | "setLightsPower" | "setBrightness" | "setBlinds" | "setTemperature" | "setClimateMode"
  | "lockAllDoors" | "armSecurity" | "disarmSecurity" | "setMusicPlaying" | "nextTrack" | "previousTrack" | "setVolume">;

export interface AssistantSnapshot {
  home: HomeDeviceState;
  energy: { todayKwh: number; watts: number };
}

export interface AssistantContext {
  actions: AssistantActions;
  read: () => AssistantSnapshot;
}

export interface AssistantResult { message: string; details: string[]; tone: "info" | "success"; }

export const ASSISTANT_EXAMPLES = [
  "Turn off the lights",
  "Set lights to 40%",
  "Set temperature to 21",
  "Open the blinds",
  "Movie mode",
  "Lock the doors",
  "Play music",
  "How much energy today?",
];

const success = (message: string, details: string[] = []): AssistantResult => ({ message, details, tone: "success" });
const info = (message: string, details: string[] = []): AssistantResult => ({ message, details, tone: "info" });
const where = (room: RoomId | undefined, wholeHome: string) => (room ? ROOM_NAMES[room] : wholeHome);

export function getAssistantSuggestions(activeScene: SceneId | null, allSecure: boolean): string[] {
  const suggestions = activeScene === "movie" ? ["Relax mode", "Set lights to 30%"] : ["Movie mode", "Set temperature to 21"];
  suggestions.push(allSecure ? "How much energy today?" : "Lock the doors");
  return suggestions;
}

function execute(intent: AssistantIntent, { actions, read }: AssistantContext): AssistantResult {
  switch (intent.kind) {
    case "scene":
      actions.activateScene(intent.scene);
      return success(`${SCENE_PRESETS[intent.scene].label} scene activated.`, describeScene(intent.scene));
    case "lights-power":
      actions.setLightsPower(intent.isOn, intent.room);
      return intent.room
        ? success(`${ROOM_NAMES[intent.room]} lights are ${intent.isOn ? "on" : "off"}.`)
        : success(`All lights are ${intent.isOn ? "on" : "off"}.`);
    case "lights-level": {
      const brightness = clamp(intent.brightness, 0, 100);
      actions.setBrightness(brightness, intent.room);
      return success(`${where(intent.room, "All")} lights set to ${brightness}%.`, [`Lights — ${brightness}%`]);
    }
    case "lights-adjust": {
      const current = read().home.roomLights[intent.room ?? "living-room"];
      const brightness = clamp((current.isOn ? current.brightness : 0) + intent.delta, 0, 100);
      actions.setBrightness(brightness, intent.room);
      return success(`${where(intent.room, "All")} lights ${intent.delta < 0 ? "dimmed" : "brightened"} to ${brightness}%.`, [`Lights — ${brightness}%`]);
    }
    case "temperature": {
      const value = clamp(intent.value, 16, 30);
      actions.setTemperature(value, intent.room);
      return success(intent.room ? `${ROOM_NAMES[intent.room]} set to ${value}°.` : `Temperature set to ${value}° across the home.`, [`Climate — ${value}°`]);
    }
    case "temperature-adjust": {
      const value = clamp(read().home.climate.roomTargets[intent.room ?? "living-room"] + intent.delta, 16, 30);
      actions.setTemperature(value, intent.room);
      return success(`${intent.delta > 0 ? "Warming" : "Cooling"} ${intent.room ? `the ${ROOM_NAMES[intent.room]}` : "the home"} to ${value}°.`, [`Climate — ${value}°`]);
    }
    case "climate-mode":
      actions.setClimateMode(intent.mode);
      return success(`Climate switched to ${intent.mode} mode.`);
    case "blinds": {
      const openPercent = clamp(intent.openPercent, 0, 100);
      actions.setBlinds(openPercent, intent.room);
      const state = openPercent === 0 ? "closed" : openPercent === 100 ? "open" : `${openPercent}% open`;
      return success(`${where(intent.room, "All")} blinds ${state}.`, [`Blinds — ${openPercent}%`]);
    }
    case "lock-doors":
      actions.lockAllDoors();
      return success("All doors are locked.", [`Security — ${getSecuritySummary(read().home.security).headline}`]);
    case "unlock-door":
      return info("For your safety, doors can only be unlocked from the Security app.", ["Open Security → Entry points"]);
    case "arm":
      actions.armSecurity(intent.mode);
      return success(`Alarm armed in ${intent.mode ?? read().home.security.mode} mode.`, [`Security — ${getSecuritySummary(read().home.security).headline}`]);
    case "disarm":
      actions.disarmSecurity();
      return success("Alarm disarmed.", ["Security — Disarmed"]);
    case "music-play":
      actions.setMusicPlaying(true);
      return success("Music is playing in the Living Room.");
    case "music-pause":
      actions.setMusicPlaying(false);
      return success("Music paused.");
    case "music-next":
      actions.nextTrack();
      return success("Skipping to the next track.");
    case "music-previous":
      actions.previousTrack();
      return success("Back to the previous track.");
    case "volume": {
      const value = clamp(intent.value, 0, 100);
      actions.setVolume(value);
      return success(`Volume set to ${value}%.`);
    }
    case "energy-query": {
      const { todayKwh, watts } = read().energy;
      return info(`You've used ${todayKwh.toFixed(1)} kWh today.`, [`Right now — ${Math.round(watts)} W`]);
    }
    case "security-query": {
      const summary = getSecuritySummary(read().home.security);
      if (summary.allSecure) return info("Everything is secure.", [`Alarm — ${summary.alarmLabel}`, `Doors — ${summary.lockedDoors} of ${summary.totalDoors} locked`]);
      if (summary.unlockedDoors.length > 0) return info(`${summary.headline}: ${summary.unlockedDoors.join(", ")}.`, [`Alarm — ${summary.alarmLabel}`]);
      return info(`${summary.headline}.`, [`Doors — ${summary.lockedDoors} of ${summary.totalDoors} locked`]);
    }
    case "unknown":
      return info("I didn't catch that. Here are a few things I can do:", ASSISTANT_EXAMPLES);
  }
}

export function runAssistantCommand(rawCommand: string, context: AssistantContext): AssistantResult {
  return execute(parseAssistantCommand(rawCommand), context);
}
