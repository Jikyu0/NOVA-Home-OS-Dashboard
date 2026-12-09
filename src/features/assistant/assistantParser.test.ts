import { describe, expect, it } from "vitest";
import { parseAssistantCommand } from "@/features/assistant/assistantParser";

describe("parseAssistantCommand", () => {
  it.each([
    ["turn off the lights", { kind: "lights-power", isOn: false }],
    ["Lights on", { kind: "lights-power", isOn: true }],
    ["turn on the kitchen lights", { kind: "lights-power", isOn: true, room: "kitchen" }],
    ["set lights to 40%", { kind: "lights-level", brightness: 40 }],
    ["dim the bedroom lights to 20 percent", { kind: "lights-level", brightness: 20, room: "bedroom" }],
    ["dim the lights", { kind: "lights-adjust", delta: -20 }],
    ["set temperature to 21", { kind: "temperature", value: 21 }],
    ["make the studio 23 degrees", { kind: "temperature", value: 23, room: "studio" }],
    ["it's too cold", { kind: "temperature-adjust", delta: 1 }],
    ["make it cooler", { kind: "temperature-adjust", delta: -1 }],
    ["switch climate to eco mode", { kind: "climate-mode", mode: "eco" }],
    ["open the blinds", { kind: "blinds", openPercent: 100 }],
    ["close the blinds", { kind: "blinds", openPercent: 0 }],
    ["open the living room blinds to 30%", { kind: "blinds", openPercent: 30, room: "living-room" }],
    ["movie mode", { kind: "scene", scene: "movie" }],
    ["activate sleep", { kind: "scene", scene: "sleep" }],
    ["Good night", { kind: "scene", scene: "sleep" }],
    ["start the relax scene", { kind: "scene", scene: "relax" }],
    ["lock the doors", { kind: "lock-doors" }],
    ["unlock the front door", { kind: "unlock-door" }],
    ["arm the alarm", { kind: "arm" }],
    ["set security to away", { kind: "arm", mode: "away" }],
    ["disarm the alarm", { kind: "disarm" }],
    ["play music", { kind: "music-play" }],
    ["pause", { kind: "music-pause" }],
    ["stop the music", { kind: "music-pause" }],
    ["next song", { kind: "music-next" }],
    ["set the volume to 30", { kind: "volume", value: 30 }],
    ["how much energy today?", { kind: "energy-query" }],
    ["what's my power usage", { kind: "energy-query" }],
    ["are the doors locked?", { kind: "security-query" }],
    ["is the house secure", { kind: "security-query" }],
    ["order a pizza", { kind: "unknown" }],
  ])("%s", (command, intent) => {
    expect(parseAssistantCommand(command)).toEqual(intent);
  });
});
