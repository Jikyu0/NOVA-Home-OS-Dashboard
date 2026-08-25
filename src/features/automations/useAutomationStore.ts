import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NovaAutomation } from "@/types/nova";

const SEEDED_AUTOMATIONS: NovaAutomation[] = [
  { id: "morning-routine", name: "Morning routine", enabled: true, trigger: { type: "time", value: "07:00" }, action: { type: "scene", value: "morning" }, lastRun: null },
  { id: "golden-hour", name: "Golden hour", enabled: true, trigger: { type: "sunset", value: "-30 min" }, action: { type: "scene", value: "relax" }, lastRun: null },
  { id: "leaving-home", name: "Leaving home", enabled: false, trigger: { type: "departure", value: "Everyone" }, action: { type: "security", value: "away" }, lastRun: null },
];

interface AutomationStore {
  automations: NovaAutomation[];
  saveAutomation: (automation: NovaAutomation) => void;
  deleteAutomation: (id: string) => void;
  toggleAutomation: (id: string) => void;
  markRun: (id: string) => void;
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
      markRun: (id) => set((state) => ({ automations: state.automations.map((item) => item.id === id ? { ...item, lastRun: new Date().toISOString() } : item) })),
    }),
    { name: "nova-automations", version: 1 },
  ),
);
