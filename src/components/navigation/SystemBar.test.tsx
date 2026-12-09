import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SystemBar } from "@/components/navigation/SystemBar";

describe("SystemBar", () => {
  it("shows the owner's initials derived from her name", () => {
    render(
      <SystemBar
        time={new Date(2026, 0, 1, 10, 0)}
        location={{ latitude: 0, longitude: 0, label: "Cali", region: "Colombia", source: "fallback" }}
        locationStatus="fallback"
        weather={null}
        weatherStatus="loading"
      />,
    );
    const avatar = screen.getByRole("button", { name: "Open Juliana's profile" });
    expect(avatar).toHaveTextContent("JM");
  });
});
