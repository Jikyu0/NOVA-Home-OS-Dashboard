import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { NovaAssistant } from "@/features/assistant/NovaAssistant";
import { createInitialHomeState } from "@/store/homeDefaults";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

beforeEach(() => {
  localStorage.clear();
  useSmartHomeStore.setState(createInitialHomeState());
});

describe("NovaAssistant", () => {
  it("runs a typed command against the home and replies", async () => {
    render(<NovaAssistant />);
    await userEvent.click(screen.getByRole("button", { name: "Open NOVA Assistant" }));
    await userEvent.type(screen.getByLabelText("Ask NOVA"), "turn off the lights{Enter}");
    expect(useSmartHomeStore.getState().roomLights.kitchen.isOn).toBe(false);
    expect(screen.getByRole("heading", { name: "All lights are off." })).toBeInTheDocument();
  });

  it("offers example commands when it does not understand", async () => {
    render(<NovaAssistant />);
    await userEvent.click(screen.getByRole("button", { name: "Open NOVA Assistant" }));
    await userEvent.type(screen.getByLabelText("Ask NOVA"), "order a pizza{Enter}");
    expect(screen.getByText("Movie mode", { selector: ".assistant-result span" })).toBeInTheDocument();
  });

  it("does not repeat a command that the reply already lists as an example", async () => {
    render(<NovaAssistant />);
    await userEvent.click(screen.getByRole("button", { name: "Open NOVA Assistant" }));
    await userEvent.type(screen.getByLabelText("Ask NOVA"), "order a pizza{Enter}");
    expect(screen.getAllByText("Movie mode")).toHaveLength(1);
  });
});
