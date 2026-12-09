import { beforeEach, describe, expect, it } from "vitest";
import { createLedger } from "@/features/energy/energyModel";
import { restoreLedger, useEnergyStore } from "@/features/energy/useEnergyStore";

const now = new Date(2026, 4, 10, 10, 0);

beforeEach(() => {
  localStorage.clear();
  useEnergyStore.setState({ ledger: { ...createLedger(now), lastTickAt: now.getTime() } });
});

describe("useEnergyStore", () => {
  it("accumulates energy on every tick and persists it", () => {
    const before = useEnergyStore.getState().ledger.todayKwh;
    useEnergyStore.getState().tick(new Date(now.getTime() + 60_000), 600);
    const after = useEnergyStore.getState().ledger.todayKwh;
    expect(after - before).toBeCloseTo(0.01, 5);
    const saved = JSON.parse(localStorage.getItem("nova-energy") ?? "{}");
    expect(saved.state.ledger.todayKwh).toBeCloseTo(after, 5);
  });
});

describe("restoreLedger", () => {
  it("replaces a malformed ledger with a fresh one", () => {
    expect(restoreLedger({ todayKwh: "lots" }, now).dayKey).toBe("2026-05-10");
    expect(restoreLedger(null, now).hourlyKwh).toHaveLength(24);
  });

  it("keeps a valid saved ledger", () => {
    const saved = { ...createLedger(now), todayKwh: 3.3 };
    expect(restoreLedger(saved, now).todayKwh).toBe(3.3);
  });
});
