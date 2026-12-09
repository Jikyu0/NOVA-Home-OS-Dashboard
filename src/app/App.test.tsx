import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/app/App";
import { createInitialHomeState } from "@/store/homeDefaults";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

beforeEach(() => {
  localStorage.clear();
  useSmartHomeStore.setState({ ...createInitialHomeState(), outsideTemperature: null });
  vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
  vi.spyOn(console, "error");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("App", () => {
  it("renders the dashboard offline and stays coherent across widgets", async () => {
    render(<App />);
    await act(async () => {});
    expect(screen.getByText("All secure")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Sleep/u }));
    expect(useSmartHomeStore.getState().security.mode).toBe("night");
    expect(screen.getByRole("button", { name: "Turn lights on" })).toBeInTheDocument();
    expect(console.error).not.toHaveBeenCalled();
  });
});
