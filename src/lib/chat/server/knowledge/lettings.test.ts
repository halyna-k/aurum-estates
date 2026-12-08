import { describe, expect, it } from "vitest";
import { LETTINGS_FACTS } from "./lettings";

const MAX_AGE_DAYS = 180;

describe("LETTINGS_FACTS", () => {
  it("names a source and a review date for every fact", () => {
    for (const fact of LETTINGS_FACTS) {
      expect(fact.text.length, fact.id).toBeGreaterThan(20);
      expect(fact.source, fact.id).toBeTruthy();
      expect(fact.reviewedAt, fact.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("fails when a fact has not been checked for six months, as a reminder to review the law", () => {
    const now = Date.now();
    for (const fact of LETTINGS_FACTS) {
      const age = (now - new Date(fact.reviewedAt).getTime()) / 86_400_000;
      expect(age, `${fact.id} was last checked on ${fact.reviewedAt}`).toBeLessThan(MAX_AGE_DAYS);
    }
  });
});
