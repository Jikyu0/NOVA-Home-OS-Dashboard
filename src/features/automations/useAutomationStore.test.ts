import { beforeEach, describe, expect, it } from "vitest";
import { restoreAutomations, SEEDED_AUTOMATIONS, useAutomationStore } from "@/features/automations/useAutomationStore";

beforeEach(() => {
  localStorage.clear();
  useAutomationStore.setState({ automations: SEEDED_AUTOMATIONS });
});

describe("useAutomationStore", () => {
  it("toggling an automation persists the new enabled state", () => {
    useAutomationStore.getState().toggleAutomation("morning-routine");
    expect(useAutomationStore.getState().automations.find((item) => item.id === "morning-routine")?.enabled).toBe(false);
    const saved = JSON.parse(localStorage.getItem("nova-automations") ?? "{}");
    expect(saved.state.automations.find((item: { id: string }) => item.id === "morning-routine").enabled).toBe(false);
  });

  it("records when an automation ran", () => {
    const when = new Date(2026, 4, 10, 7, 0, 3);
    useAutomationStore.getState().markRun("morning-routine", when);
    expect(useAutomationStore.getState().automations[0].lastRun).toBe(when.toISOString());
  });
});

describe("restoreAutomations", () => {
  it("drops malformed entries and falls back to the seed for garbage", () => {
    expect(restoreAutomations("nope")).toEqual(SEEDED_AUTOMATIONS);
    const restored = restoreAutomations([SEEDED_AUTOMATIONS[0], { id: 3 }, { ...SEEDED_AUTOMATIONS[1], trigger: { type: "teleport", value: "" } }]);
    expect(restored).toEqual([SEEDED_AUTOMATIONS[0]]);
  });
});
