import { describe, expect, it } from "vitest";
import { getInitials } from "@/utils/initials";

describe("getInitials", () => {
  it("uses the first letter of the first and last name", () => {
    expect(getInitials("Juliana Mejia")).toBe("JM");
  });

  it("ignores middle names and extra whitespace", () => {
    expect(getInitials("  juliana   andrea  mejia ")).toBe("JM");
  });

  it("returns a single initial for a single name", () => {
    expect(getInitials("Nova")).toBe("N");
  });

  it("returns an empty string for an empty name", () => {
    expect(getInitials("   ")).toBe("");
  });
});
