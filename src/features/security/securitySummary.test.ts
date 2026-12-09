import { describe, expect, it } from "vitest";
import { getSecuritySummary } from "@/features/security/securitySummary";
import { createInitialHomeState } from "@/store/homeDefaults";

const base = createInitialHomeState().security;

describe("getSecuritySummary", () => {
  it("is all secure only when armed and every door is locked", () => {
    expect(getSecuritySummary(base)).toMatchObject({ allSecure: true, lockedDoors: 4, totalDoors: 4, headline: "All secure" });
  });

  it("needs attention when a door is unlocked", () => {
    const summary = getSecuritySummary({ ...base, doors: { ...base.doors, garage: false } });
    expect(summary).toMatchObject({ allSecure: false, lockedDoors: 3, unlockedDoors: ["garage"] });
    expect(summary.headline).toBe("1 door unlocked");
  });

  it("needs attention when the alarm is disarmed", () => {
    const summary = getSecuritySummary({ ...base, armed: false });
    expect(summary.allSecure).toBe(false);
    expect(summary.headline).toBe("Alarm disarmed");
  });

  it("describes the alarm state", () => {
    expect(getSecuritySummary({ ...base, mode: "night" }).alarmLabel).toBe("Armed · Night");
    expect(getSecuritySummary({ ...base, armed: false }).alarmLabel).toBe("Disarmed");
  });
});
