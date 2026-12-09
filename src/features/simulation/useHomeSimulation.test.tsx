import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLedger } from "@/features/energy/energyModel";
import { useEnergyStore } from "@/features/energy/useEnergyStore";
import { SIMULATION_TICK_MS, useHomeSimulation } from "@/features/simulation/useHomeSimulation";
import { createInitialHomeState } from "@/store/homeDefaults";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { NovaWeather } from "@/types/nova";

const start = new Date(2026, 4, 10, 10, 0);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(start);
  localStorage.clear();
  useSmartHomeStore.setState({ ...createInitialHomeState(), outsideTemperature: null });
  useEnergyStore.setState({ ledger: { ...createLedger(start), lastTickAt: start.getTime() } });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useHomeSimulation", () => {
  it("feeds the outdoor temperature into the home", () => {
    renderHook(() => useHomeSimulation({ temperature: 27.4, sunset: new Date(2026, 4, 10, 18, 0) } as NovaWeather));
    expect(useSmartHomeStore.getState().outsideTemperature).toBe(27.4);
  });

  it("accumulates energy on every tick while mounted", () => {
    const { unmount } = renderHook(() => useHomeSimulation(null));
    const before = useEnergyStore.getState().ledger.todayKwh;
    act(() => { vi.advanceTimersByTime(SIMULATION_TICK_MS * 3); });
    const during = useEnergyStore.getState().ledger.todayKwh;
    expect(during).toBeGreaterThan(before);
    unmount();
    act(() => { vi.advanceTimersByTime(SIMULATION_TICK_MS * 3); });
    expect(useEnergyStore.getState().ledger.todayKwh).toBe(during);
  });
});
