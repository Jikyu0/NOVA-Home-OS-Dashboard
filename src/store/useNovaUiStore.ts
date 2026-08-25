import { create } from "zustand";
import type { NovaApp } from "@/types/nova";

interface NovaUiStore {
  activeApp: NovaApp | null;
  recentApps: NovaApp[];
  isSwitcherOpen: boolean;
  setActiveApp: (app: NovaApp | null) => void;
  openApp: (app: NovaApp) => void;
  closeApp: () => void;
  toggleSwitcher: (open?: boolean) => void;
}

function withRecent(app: NovaApp, recentApps: NovaApp[]): NovaApp[] {
  return [app, ...recentApps.filter((item) => item !== app)].slice(0, 5);
}

export const useNovaUiStore = create<NovaUiStore>((set) => ({
  activeApp: null,
  recentApps: ["climate", "music", "rooms", "energy"],
  isSwitcherOpen: false,
  setActiveApp: (app) => set((state) => app
    ? { activeApp: app, recentApps: withRecent(app, state.recentApps), isSwitcherOpen: false }
    : { activeApp: null, isSwitcherOpen: false }),
  openApp: (app) => set((state) => ({ activeApp: app, recentApps: withRecent(app, state.recentApps), isSwitcherOpen: false })),
  closeApp: () => set({ activeApp: null, isSwitcherOpen: false }),
  toggleSwitcher: (open) => set((state) => ({ isSwitcherOpen: open ?? !state.isSwitcherOpen })),
}));
