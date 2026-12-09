import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { advanceLedger, createLedger, type EnergyLedger } from "@/features/energy/energyModel";

const ENERGY_SCHEMA_VERSION = 1;

interface EnergyStore {
  ledger: EnergyLedger;
  tick: (now: Date, watts: number) => void;
}

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

/** Accepts a saved ledger only if every field is well formed; otherwise starts a fresh day. */
export function restoreLedger(value: unknown, now: Date): EnergyLedger {
  const saved = value as Partial<EnergyLedger> | null;
  const valid = saved !== null && typeof saved === "object"
    && typeof saved.dayKey === "string"
    && isNumber(saved.todayKwh) && saved.todayKwh >= 0
    && isNumber(saved.yesterdayKwh) && saved.yesterdayKwh >= 0
    && Array.isArray(saved.hourlyKwh) && saved.hourlyKwh.length === 24 && saved.hourlyKwh.every(isNumber)
    && (saved.lastTickAt === null || isNumber(saved.lastTickAt));
  return valid ? (saved as EnergyLedger) : createLedger(now);
}

export const useEnergyStore = create<EnergyStore>()(
  persist(
    (set) => ({
      ledger: createLedger(new Date()),
      tick: (now, watts) => set((state) => ({ ledger: advanceLedger(state.ledger, now, watts) })),
    }),
    {
      name: "nova-energy",
      version: ENERGY_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ ledger }) => ({ ledger }),
      migrate: () => ({ ledger: createLedger(new Date()) }),
      merge: (persisted, current) => ({ ...current, ledger: restoreLedger((persisted as { ledger?: unknown } | undefined)?.ledger, new Date()) }),
    },
  ),
);
