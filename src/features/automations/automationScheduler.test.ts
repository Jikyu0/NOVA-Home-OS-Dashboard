import { describe, expect, it } from "vitest";
import { describeSchedule, findDueAutomations, scheduledTimeToday } from "@/features/automations/automationScheduler";
import type { NovaAutomation } from "@/types/nova";

const at = (hours: number, minutes: number, seconds = 0) => new Date(2026, 4, 10, hours, minutes, seconds);

const automation = (overrides: Partial<NovaAutomation>): NovaAutomation => ({
  id: "a", name: "Test", enabled: true,
  trigger: { type: "time", value: "07:00" }, action: { type: "scene", value: "morning" }, lastRun: null,
  ...overrides,
});

describe("scheduledTimeToday", () => {
  it("parses a time of day", () => {
    expect(scheduledTimeToday({ type: "time", value: "07:30" }, at(12, 0), null)).toEqual(at(7, 30));
  });

  it("offsets from today's sunset, or a fallback sunset", () => {
    expect(scheduledTimeToday({ type: "sunset", value: "-30 min" }, at(12, 0), at(18, 10))).toEqual(at(17, 40));
    expect(scheduledTimeToday({ type: "sunset", value: "+15 min" }, at(12, 0), null)).toEqual(at(18, 45));
    expect(scheduledTimeToday({ type: "sunset", value: "At sunset" }, at(12, 0), at(18, 10))).toEqual(at(18, 10));
  });

  it("has no schedule for presence triggers or malformed times", () => {
    expect(scheduledTimeToday({ type: "arrival", value: "Juliana" }, at(12, 0), null)).toBeNull();
    expect(scheduledTimeToday({ type: "time", value: "soon" }, at(12, 0), null)).toBeNull();
  });
});

describe("findDueAutomations", () => {
  it("returns enabled automations whose time has just arrived", () => {
    const due = findDueAutomations([automation({})], at(7, 0, 20), null);
    expect(due.map((item) => item.id)).toEqual(["a"]);
  });

  it("ignores disabled automations", () => {
    expect(findDueAutomations([automation({ enabled: false })], at(7, 0, 20), null)).toEqual([]);
  });

  it("does not fire before the time or long after it", () => {
    expect(findDueAutomations([automation({})], at(6, 59, 50), null)).toEqual([]);
    expect(findDueAutomations([automation({})], at(7, 30), null)).toEqual([]);
  });

  it("fires only once per occurrence", () => {
    const ran = automation({ lastRun: at(7, 0, 5).toISOString() });
    expect(findDueAutomations([ran], at(7, 1), null)).toEqual([]);
    const ranYesterday = automation({ lastRun: new Date(2026, 4, 9, 7, 0, 5).toISOString() });
    expect(findDueAutomations([ranYesterday], at(7, 1), null)).toHaveLength(1);
  });
});

describe("describeSchedule", () => {
  it("explains when a routine runs", () => {
    expect(describeSchedule({ type: "time", value: "07:00" })).toBe("Every day at 07:00");
    expect(describeSchedule({ type: "sunset", value: "-30 min" })).toBe("30 min before sunset");
    expect(describeSchedule({ type: "departure", value: "Everyone" })).toBe("When everyone leaves · run manually in this demo");
  });
});
