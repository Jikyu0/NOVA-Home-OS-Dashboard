import { beforeEach, describe, expect, it } from "vitest";
import { ASSISTANT_EXAMPLES, runAssistantCommand, type AssistantContext } from "@/features/assistant/assistantCommands";
import { createInitialHomeState } from "@/store/homeDefaults";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import { ROOM_IDS } from "@/types/home";

const context = (): AssistantContext => ({
  actions: useSmartHomeStore.getState(),
  read: () => ({ home: useSmartHomeStore.getState(), energy: { todayKwh: 6.42, watts: 812 } }),
});
const home = () => useSmartHomeStore.getState();

beforeEach(() => {
  localStorage.clear();
  useSmartHomeStore.setState(createInitialHomeState());
});

describe("runAssistantCommand", () => {
  it("turns every light off", () => {
    const result = runAssistantCommand("turn off the lights", context());
    for (const room of ROOM_IDS) expect(home().roomLights[room].isOn).toBe(false);
    expect(result.message).toBe("All lights are off.");
    expect(result.tone).toBe("success");
  });

  it("sets a room's brightness", () => {
    const result = runAssistantCommand("set the kitchen lights to 40%", context());
    expect(home().roomLights.kitchen).toEqual({ isOn: true, brightness: 40 });
    expect(result.message).toBe("Kitchen lights set to 40%.");
  });

  it("dims relative to the current level", () => {
    useSmartHomeStore.getState().setBrightness(70);
    runAssistantCommand("dim the lights", context());
    expect(home().roomLights["living-room"].brightness).toBe(50);
  });

  it("sets the temperature across the home", () => {
    const result = runAssistantCommand("set temperature to 21", context());
    for (const room of ROOM_IDS) expect(home().climate.roomTargets[room]).toBe(21);
    expect(result.message).toBe("Temperature set to 21° across the home.");
  });

  it("opens and closes the blinds", () => {
    runAssistantCommand("close the blinds", context());
    expect(home().roomBlinds.kitchen.openPercent).toBe(0);
    runAssistantCommand("open the blinds", context());
    expect(home().roomBlinds.kitchen.openPercent).toBe(100);
  });

  it("activates scenes and lists what changed", () => {
    const result = runAssistantCommand("movie mode", context());
    expect(home().activeScene).toBe("movie");
    expect(result.message).toBe("Movie scene activated.");
    expect(result.details).toContain("Lights — 15%");
  });

  it("locks the doors", () => {
    useSmartHomeStore.getState().setDoorLocked("front", false);
    runAssistantCommand("lock the doors", context());
    expect(home().security.doors.front).toBe(true);
  });

  it("refuses to unlock doors by voice", () => {
    const result = runAssistantCommand("unlock the front door", context());
    expect(home().security.doors.front).toBe(true);
    expect(result.tone).toBe("info");
  });

  it("plays and pauses music explicitly", () => {
    runAssistantCommand("pause", context());
    expect(home().music.isPlaying).toBe(false);
    runAssistantCommand("play music", context());
    expect(home().music.isPlaying).toBe(true);
  });

  it("answers energy questions from live data without changing state", () => {
    const before = home();
    const result = runAssistantCommand("how much energy today?", context());
    expect(result.message).toBe("You've used 6.4 kWh today.");
    expect(result.details).toEqual(["Right now — 812 W"]);
    expect(home()).toBe(before);
  });

  it("reports security status", () => {
    useSmartHomeStore.getState().setDoorLocked("garage", false);
    expect(runAssistantCommand("are the doors locked?", context()).message).toBe("1 door unlocked: garage.");
  });

  it("suggests commands when it does not understand", () => {
    const result = runAssistantCommand("order a pizza", context());
    expect(result.tone).toBe("info");
    expect(result.details).toEqual(ASSISTANT_EXAMPLES);
  });
});
