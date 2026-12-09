import { describe, expect, it, vi } from "vitest";
import { executeAutomation, type AutomationRuntimeActions } from "@/features/automations/automationRuntime";
import type { NovaAutomation } from "@/types/nova";

const actions = (): AutomationRuntimeActions => ({
  activateScene: vi.fn(), setBrightness: vi.fn(), setBlinds: vi.fn(), setTemperature: vi.fn(), setSecurityMode: vi.fn(), lockAllDoors: vi.fn(),
});
const make = (action: NovaAutomation["action"]): NovaAutomation => ({ id: "x", name: "X", enabled: true, trigger: { type: "time", value: "07:00" }, action, lastRun: null });

describe("executeAutomation", () => {
  it("activates scenes and describes the result", () => {
    const spy = actions();
    expect(executeAutomation(make({ type: "scene", value: "relax" }), spy)).toBe("Relax scene activated.");
    expect(spy.activateScene).toHaveBeenCalledWith("relax");
  });

  it("applies lights, blinds and temperature to the whole home", () => {
    const spy = actions();
    expect(executeAutomation(make({ type: "lights", value: "45" }), spy)).toBe("Lights set to 45% across the home.");
    expect(spy.setBrightness).toHaveBeenCalledWith(45);
    expect(executeAutomation(make({ type: "blinds", value: 0 }), spy)).toBe("Blinds closed across the home.");
    expect(executeAutomation(make({ type: "temperature", value: "21" }), spy)).toBe("Temperature set to 21° in every room.");
  });

  it("arms security and locks doors when leaving or sleeping", () => {
    const spy = actions();
    expect(executeAutomation(make({ type: "security", value: "away" }), spy)).toBe("Security armed in away mode; doors locked.");
    expect(spy.setSecurityMode).toHaveBeenCalledWith("away");
    expect(spy.lockAllDoors).toHaveBeenCalled();
  });
});
