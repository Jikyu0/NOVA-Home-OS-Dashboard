import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AutomationActionType, AutomationTriggerType, NovaAutomation } from "@/types/nova";

export const SEEDED_AUTOMATIONS: NovaAutomation[] = [
  { id: "morning-routine", name: "Morning routine", enabled: true, trigger: { type: "time", value: "07:00" }, action: { type: "scene", value: "morning" }, lastRun: null },
  { id: "golden-hour", name: "Golden hour", enabled: true, trigger: { type: "sunset", value: "-30 min" }, action: { type: "scene", value: "relax" }, lastRun: null },
  { id: "lights-out", name: "Lights out", enabled: true, trigger: { type: "time", value: "23:30" }, action: { type: "scene", value: "sleep" }, lastRun: null },
  { id: "leaving-home", name: "Leaving home", enabled: false, trigger: { type: "departure", value: "Everyone" }, action: { type: "security", value: "away" }, lastRun: null },
];

const AUTOMATION_SCHEMA_VERSION = 2;
const TRIGGERS: AutomationTriggerType[] = ["time", "sunset", "arrival", "departure"];
const ACTIONS: AutomationActionType[] = ["scene", "lights", "blinds", "temperature", "security"];

function isAutomation(value: unknown): value is NovaAutomation {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<NovaAutomation>;
  return typeof item.id === "string" && typeof item.name === "string" && typeof item.enabled === "boolean"
    && TRIGGERS.includes(item.trigger?.type as AutomationTriggerType) && typeof item.trigger?.value === "string"
    && ACTIONS.includes(item.action?.type as AutomationActionType)
    && (typeof item.action?.value === "string" || typeof item.action?.value === "number")
    && (item.lastRun === null || typeof item.lastRun === "string");
}

/** Keeps every well-formed saved automation; anything unreadable falls back to the seeded set. */
export function restoreAutomations(value: unknown): NovaAutomation[] {
  if (!Array.isArray(value)) return SEEDED_AUTOMATIONS;
  return value.filter(isAutomation);
}

interface AutomationStore {
  automations: NovaAutomation[];
  saveAutomation: (automation: NovaAutomation) => void;
  deleteAutomation: (id: string) => void;
  toggleAutomation: (id: string) => void;
  markRun: (id: string, at?: Date) => void;
}

export const useAutomationStore = create<AutomationStore>()(
  persist(
    (set) => ({
      automations: SEEDED_AUTOMATIONS,
      saveAutomation: (automation) => set((state) => ({
        automations: state.automations.some((item) => item.id === automation.id)
          ? state.automations.map((item) => item.id === automation.id ? automation : item)
          : [...state.automations, automation],
      })),
      deleteAutomation: (id) => set((state) => ({ automations: state.automations.filter((item) => item.id !== id) })),
      toggleAutomation: (id) => set((state) => ({ automations: state.automations.map((item) => item.id === id ? { ...item, enabled: !item.enabled } : item) })),
      markRun: (id, at = new Date()) => set((state) => ({ automations: state.automations.map((item) => item.id === id ? { ...item, lastRun: at.toISOString() } : item) })),
    }),
    {
      name: "nova-automations",
      version: AUTOMATION_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ automations }) => ({ automations }),
      migrate: (persisted) => ({ automations: restoreAutomations((persisted as { automations?: unknown } | undefined)?.automations) }),
      merge: (persisted, current) => {
        const saved = (persisted as { automations?: unknown } | undefined)?.automations;
        return { ...current, automations: saved === undefined ? current.automations : restoreAutomations(saved) };
      },
    },
  ),
);
