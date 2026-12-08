import "server-only";

import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from "obscenity";

const matcher = new RegExpMatcher({
  ...englishDataset.build(),
  ...englishRecommendedTransformers,
});

const ALLOWED = [/\bDick(?= [A-Z][a-z]+)/g, /\bPenistone\b/gi];

/** Offensive wording in an applicant's message. */
export function isOffensive(text: string): boolean {
  const normalized = ALLOWED.reduce((result, pattern) => result.replace(pattern, " "), text);

  return matcher.hasMatch(normalized);
}
