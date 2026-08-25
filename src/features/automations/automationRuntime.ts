import type { NovaAutomation, SceneId, SecurityMode } from "@/types/nova";

export interface AutomationRuntimeActions {
  activateScene: (scene: SceneId) => void;
  setBrightness: (value: number) => void;
  setBlinds: (value: number) => void;
  setTemperature: (value: number) => void;
  setSecurityMode: (mode: SecurityMode) => void;
  lockAllDoors: () => void;
}

export function executeAutomation(automation: NovaAutomation, actions: AutomationRuntimeActions): string {
  const { type, value } = automation.action;
  if (type === "scene") actions.activateScene(value as SceneId);
  if (type === "lights") actions.setBrightness(Number(value));
  if (type === "blinds") actions.setBlinds(Number(value));
  if (type === "temperature") actions.setTemperature(Number(value));
  if (type === "security") {
    actions.setSecurityMode(value as SecurityMode);
    if (value === "away" || value === "night") actions.lockAllDoors();
  }
  return `${automation.name} completed.`;
}
