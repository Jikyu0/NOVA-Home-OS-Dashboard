import { executeAutomation } from "@/features/automations/automationRuntime";
import { findDueAutomations } from "@/features/automations/automationScheduler";
import { useAutomationStore } from "@/features/automations/useAutomationStore";
import { computePowerBreakdown } from "@/features/energy/energyModel";
import { useEnergyStore } from "@/features/energy/useEnergyStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

export interface SimulationTickResult {
  watts: number;
  ran: string[];
}

/**
 * One step of the home simulation: run any automation that is due, then
 * integrate the resulting power draw into today's energy ledger.
 */
export function runSimulationTick(now: Date, sunset: Date | null): SimulationTickResult {
  const automations = useAutomationStore.getState();
  const due = findDueAutomations(automations.automations, now, sunset);
  for (const automation of due) {
    const message = executeAutomation(automation, useSmartHomeStore.getState());
    automations.markRun(automation.id, now);
    useNotificationStore.getState().notify({ title: automation.name, message, tone: "success" });
  }

  const home = useSmartHomeStore.getState();
  const watts = computePowerBreakdown(home, home.outsideTemperature).total;
  useEnergyStore.getState().tick(now, watts);
  return { watts, ran: due.map((automation) => automation.id) };
}
