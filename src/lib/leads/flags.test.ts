import { describe, expect, it } from "vitest";
import { leadFlags } from "./flags";

describe("leadFlags", () => {
  it("returns no flags for an ordinary enquiry", () => {
    expect(leadFlags()).toEqual([]);
  });

  it("returns no flags when there were no warnings", () => {
    expect(leadFlags(0)).toEqual([]);
  });

  it("flags offensive language after a warning", () => {
    expect(leadFlags(1)).toEqual(["offensive_language"]);
  });

  it("keeps the flag after multiple warnings", () => {
    expect(leadFlags(2)).toEqual(["offensive_language"]);
  });
});
