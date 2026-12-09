import { beforeEach, describe, expect, it } from "vitest";
import { SEEDED_AUTOMATIONS, useAutomationStore } from "@/features/automations/useAutomationStore";
import { createLedger } from "@/features/energy/energyModel";
import { useEnergyStore } from "@/features/energy/useEnergyStore";
import { runSimulationTick } from "@/features/simulation/simulationTick";
import { createInitialHomeState } from "@/store/homeDefaults";
import { useNotificationStore } from "@/store/useNotificationStore";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

const sevenAm = new Date(2026, 4, 10, 7, 0, 10);

beforeEach(() => {
  localStorage.clear();
  useSmartHomeStore.setState({ ...createInitialHomeState(), outsideTemperature: 20 });
  useAutomationStore.setState({ automations: SEEDED_AUTOMATIONS });
  useEnergyStore.setState({ ledger: { ...createLedger(sevenAm), lastTickAt: sevenAm.getTime() - 5_000 } });
  useNotificationStore.setState({ notifications: [] });
});

describe("runSimulationTick", () => {
  it("runs a due automation through the store and notifies", () => {
    useSmartHomeStore.getState().setMusicPlaying(false);
    const result = runSimulationTick(sevenAm, null);
    expect(result.ran).toEqual(["morning-routine"]);
    expect(useSmartHomeStore.getState().activeScene).toBe("morning");
    expect(useSmartHomeStore.getState().music.isPlaying).toBe(true);
    expect(useAutomationStore.getState().automations[0].lastRun).toBe(sevenAm.toISOString());
    expect(useNotificationStore.getState().notifications.at(-1)).toMatchObject({ title: "Morning routine", tone: "success" });
  });

  it("does not run the same automation twice", () => {
    runSimulationTick(sevenAm, null);
    const again = runSimulationTick(new Date(sevenAm.getTime() + 5_000), null);
    expect(again.ran).toEqual([]);
  });

  it("skips disabled automations", () => {
    useAutomationStore.getState().toggleAutomation("morning-routine");
    expect(runSimulationTick(sevenAm, null).ran).toEqual([]);
    expect(useSmartHomeStore.getState().activeScene).toBeNull();
  });

  it("accumulates energy from the live power draw", () => {
    const before = useEnergyStore.getState().ledger.todayKwh;
    const { watts } = runSimulationTick(new Date(2026, 4, 10, 9, 0), null);
    expect(watts).toBeGreaterThan(0);
    expect(useEnergyStore.getState().ledger.todayKwh).toBeGreaterThan(before);
  });
});
