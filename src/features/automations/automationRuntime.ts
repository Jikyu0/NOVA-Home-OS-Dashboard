import type { NovaAutomation, SceneId, SecurityMode } from "@/types/nova";

export interface AutomationRuntimeActions {
  activateScene: (scene: SceneId) => void;
  setBrightness: (value: number) => void;
  setBlinds: (value: number) => void;
  setTemperature: (value: number) => void;
  setSecurityMode: (mode: SecurityMode) => void;
  lockAllDoors: () => void;
}

const capitalize = (value: string) => `${value[0].toUpperCase()}${value.slice(1)}`;

/** Applies an automation through the same store actions the UI uses and describes what changed. */
export function executeAutomation(automation: NovaAutomation, actions: AutomationRuntimeActions): string {
  const { type, value } = automation.action;
  if (type === "scene") {
    actions.activateScene(value as SceneId);
    return `${capitalize(String(value))} scene activated.`;
  }
  if (type === "lights") {
    const brightness = Number(value);
    actions.setBrightness(brightness);
    return brightness === 0 ? "Lights turned off across the home." : `Lights set to ${brightness}% across the home.`;
  }
  if (type === "blinds") {
    const openPercent = Number(value);
    actions.setBlinds(openPercent);
    return openPercent === 0 ? "Blinds closed across the home." : `Blinds opened to ${openPercent}% across the home.`;
  }
  if (type === "temperature") {
    actions.setTemperature(Number(value));
    return `Temperature set to ${Number(value)}° in every room.`;
  }
  const mode = value as SecurityMode;
  actions.setSecurityMode(mode);
  if (mode === "away" || mode === "night") {
    actions.lockAllDoors();
    return `Security armed in ${mode} mode; doors locked.`;
  }
  return `Security armed in ${mode} mode.`;
}
