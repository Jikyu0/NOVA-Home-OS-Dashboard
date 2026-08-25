import { create } from "zustand";
import type { NovaApp } from "@/types/nova";

interface NovaUiStore {
  activeApp: NovaApp | null;
  setActiveApp: (app: NovaApp | null) => void;
}

export const useNovaUiStore = create<NovaUiStore>((set) => ({
  activeApp: null,
  setActiveApp: (activeApp) => set({ activeApp }),
}));

