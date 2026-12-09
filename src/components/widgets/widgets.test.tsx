import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { EnergyWidget } from "@/components/widgets/EnergyWidget";
import { LightsWidget } from "@/components/widgets/LightsWidget";
import { LivingRoomWidget } from "@/components/widgets/LivingRoomWidget";
import { ScenesWidget } from "@/components/widgets/ScenesWidget";
import { SecurityWidget } from "@/components/widgets/SecurityWidget";
import { createInitialHomeState } from "@/store/homeDefaults";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

beforeEach(() => {
  localStorage.clear();
  useSmartHomeStore.setState({ ...createInitialHomeState(), outsideTemperature: 22 });
});

const readWatts = () => Number(screen.getByTestId("live-power").textContent?.replace(/\D/gu, ""));

describe("home widgets", () => {
  it("energy reacts immediately when the lights are switched off", async () => {
    render(<><LightsWidget /><EnergyWidget /></>);
    const before = readWatts();
    await userEvent.click(screen.getByRole("button", { name: "Turn lights off" }));
    expect(readWatts()).toBeLessThan(before);
  });

  it("marks the chosen scene and clears it after a manual change", async () => {
    render(<><ScenesWidget /><LightsWidget /></>);
    const movie = screen.getByRole("button", { name: /Movie/u });
    await userEvent.click(movie);
    expect(movie).toHaveAttribute("aria-pressed", "true");
    expect(useSmartHomeStore.getState().roomLights["living-room"].brightness).toBe(15);
    await userEvent.click(screen.getByRole("button", { name: "Turn lights off" }));
    expect(movie).toHaveAttribute("aria-pressed", "false");
  });

  it("security summary reflects doors and alarm", () => {
    render(<SecurityWidget />);
    expect(screen.getByText("All secure")).toBeInTheDocument();
    act(() => useSmartHomeStore.getState().setDoorLocked("front", false));
    expect(screen.getByText("1 door unlocked")).toBeInTheDocument();
    act(() => {
      useSmartHomeStore.getState().lockAllDoors();
      useSmartHomeStore.getState().disarmSecurity();
    });
    expect(screen.getByText("Alarm disarmed")).toBeInTheDocument();
  });

  it("living room shows how many devices are really active", () => {
    render(<LivingRoomWidget environment="day" environmentImage="" weather={null} />);
    const before = screen.getByText(/devices? active/u).textContent;
    act(() => {
      useSmartHomeStore.getState().setLightsPower(false, "living-room");
      useSmartHomeStore.getState().setMusicPlaying(false);
    });
    expect(screen.getByText(/devices? active/u).textContent).not.toBe(before);
    expect(screen.getByText(/devices? active/u)).toHaveTextContent("2 of 5 devices active");
  });
});
