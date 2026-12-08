import type { LeadFlag } from "@/types/lead";

/** Internal notes for the agent. The applicant is never automatically rejected because of a flag. */
export function leadFlags(warnings = 0): LeadFlag[] {
  return warnings > 0 ? ["offensive_language"] : [];
}
