import { describe, expect, it } from "vitest";
import { isOffensive } from "./conduct";

describe("isOffensive", () => {
  it("detects offensive wording", () => {
    expect(isOffensive("Tom Fuck")).toBe(true);
    expect(isOffensive("fuck@gmail.com")).toBe(true);
    expect(isOffensive("you are a dick")).toBe(true);
  });

  it("allows legitimate names and place names", () => {
    expect(isOffensive("Dick Cockburn from Penistone")).toBe(false);
    expect(isOffensive("a flat in Scunthorpe")).toBe(false);
  });
});
