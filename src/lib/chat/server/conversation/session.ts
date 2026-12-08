import "server-only";

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { IsoDateTime, LeadAnswers } from "@/types/lead";
import {
  type AskedField,
  FIELD_ORDER,
  fieldSpec,
  isAsked,
  retryText,
} from "@/lib/chat/server/answers/fields";
import { isDecline } from "@/lib/chat/server/answers/parsers";

export type Phase = "collecting" | "confirming" | "saved" | "closed";

export interface Session {
  sessionId: string;
  privacyAcknowledgedAt?: IsoDateTime;

  phase: Phase;
  answers: Partial<LeadAnswers>;
  declined: AskedField[];
  attempts: Partial<Record<AskedField, number>>;
  warnings: number;
}

export interface Context {
  /** Rent of the property the applicant is enquiring about, if there is one. */
  propertyRentPcm?: number;
  /** Agency rule: income as a multiple of the annual rent. */
  incomeToAnnualRent: number;
}

export type Outcome =
  | { kind: "accepted" }
  | { kind: "declined" }
  | { kind: "retry"; message: string }
  | { kind: "skipped" }
  | { kind: "handover" };

/** A property enquiry already tells us these, so they are not asked again. */
const PROPERTY_FIELDS: AskedField[] = ["propertyType", "bedrooms", "area", "budget"];

const MAX_FAILED = { optional: 2, required: 3 };

export function newSession(propertyId?: string): Session {
  return {
    sessionId: randomUUID(),
    phase: "collecting",
    answers: propertyId ? { propertyId } : {},
    declined: [],
    attempts: {},
    warnings: 0,
  };
}

/* ---------- What to ask next ---------- */
function isSettled(session: Session, key: AskedField): boolean {
  return session.answers[key] !== undefined || session.declined.includes(key);
}

export function isSkipped(session: Session, key: AskedField, ctx: Context): boolean {
  if (ctx.propertyRentPcm !== undefined && PROPERTY_FIELDS.includes(key)) return true;

  // A room in a shared house is not described by a number of bedrooms.
  if (key === "bedrooms" && session.answers.propertyType === "room") return true;

  if (key === "hasGuarantor") {
    const rent = ctx.propertyRentPcm ?? session.answers.budget;
    const income = session.answers.annualIncome;
    return (
      rent !== undefined && income !== undefined && income >= rent * 12 * ctx.incomeToAnnualRent
    );
  }

  return false;
}

/** The next field to ask about, or undefined when there is nothing left. */
export function nextField(session: Session, ctx: Context): AskedField | undefined {
  return FIELD_ORDER.find((key) => !isSettled(session, key) && !isSkipped(session, key, ctx));
}

/* ---------- Taking an answer ---------- */
function withAnswer(answers: Partial<LeadAnswers>, field: AskedField, value: unknown) {
  return { ...answers, [field]: value } as Partial<LeadAnswers>;
}

function withoutAttempts(attempts: Session["attempts"], field: AskedField): Session["attempts"] {
  return Object.fromEntries(
    Object.entries(attempts).filter(([key]) => key !== field),
  ) as Session["attempts"];
}

/** Forgets an answer so that the field is asked again, for a correction. */
export function reopenField(session: Session, field: AskedField): Session {
  // Changing from a studio also forgets the bedrooms that the studio set to zero.
  const forgotten = field === "propertyType" && session.answers.bedrooms === 0 ? ["bedrooms"] : [];
  return {
    ...session,
    phase: "collecting",
    answers: Object.fromEntries(
      Object.entries(session.answers).filter(([key]) => key !== field && !forgotten.includes(key)),
    ) as Partial<LeadAnswers>,
    declined: session.declined.filter((key) => key !== field),
    attempts: withoutAttempts(session.attempts, field),
  };
}

export function applyAnswer(
  session: Session,
  field: AskedField,
  text: string,
  now = new Date(),
): { session: Session; outcome: Outcome } {
  const spec = fieldSpec(field);
  const declining = isDecline(text);

  if (declining && spec.skippable) {
    return {
      session: {
        ...session,
        declined: [...session.declined, field],
        attempts: withoutAttempts(session.attempts, field),
      },
      outcome: { kind: "declined" },
    };
  }

  const result = declining ? ({ ok: false, reason: "unclear" } as const) : spec.parse(text, now);

  if (result.ok) {
    // A studio has no separate bedroom, so that question is not asked.
    const answers = withAnswer(session.answers, field, result.value);
    return {
      session: {
        ...session,
        answers:
          field === "propertyType" && result.value === "studio"
            ? withAnswer(answers, "bedrooms", 0)
            : answers,
        attempts: withoutAttempts(session.attempts, field),
      },
      outcome: { kind: "accepted" },
    };
  }

  const failed = (session.attempts[field] ?? 0) + 1;

  if (failed < (spec.required ? MAX_FAILED.required : MAX_FAILED.optional)) {
    return {
      session: { ...session, attempts: { ...session.attempts, [field]: failed } },
      outcome: { kind: "retry", message: retryText(spec, result.reason) },
    };
  }

  if (spec.required) {
    return { session: { ...session, phase: "closed" }, outcome: { kind: "handover" } };
  }

  return {
    session: {
      ...session,
      declined: [...session.declined, field],
      attempts: withoutAttempts(session.attempts, field),
    },
    outcome: { kind: "skipped" },
  };
}

/* ---------- Signing, so the browser cannot edit the session ---------- */
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

const sessionSchema = z.object({
  sessionId: z.uuid(),
  privacyAcknowledgedAt: z.iso.datetime().optional(),

  phase: z.enum(["collecting", "confirming", "saved", "closed"]),
  answers: z.record(z.string(), z.unknown()),
  declined: z.array(z.string()),
  attempts: z.record(z.string(), z.number().int().min(0).max(10)),
  warnings: z.number().int().min(0),
});

const envelopeSchema = z.object({ session: sessionSchema, issuedAt: z.number() });

function sign(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

export function sealSession(session: Session, secret: string, now = new Date()): string {
  const body = Buffer.from(JSON.stringify({ session, issuedAt: now.getTime() })).toString(
    "base64url",
  );
  return `${body}.${sign(body, secret)}`;
}

/** Returns null for a forged, expired or outdated token, and the caller starts a new session. */
export function openSession(token: string, secret: string, now = new Date()): Session | null {
  const [body, signature, ...extra] = token.split(".");
  if (!body || !signature || extra.length) return null;

  const expected = Buffer.from(sign(body, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

  let envelope;
  try {
    envelope = envelopeSchema.parse(JSON.parse(Buffer.from(body, "base64url").toString()));
  } catch {
    return null;
  }
  if (now.getTime() - envelope.issuedAt > MAX_AGE_MS) return null;

  const { session } = envelope;
  return {
    sessionId: session.sessionId,
    privacyAcknowledgedAt: session.privacyAcknowledgedAt,

    phase: session.phase,
    answers: Object.fromEntries(
      Object.entries(session.answers).filter(([key]) => key === "propertyId" || isAsked(key)),
    ) as Partial<LeadAnswers>,
    declined: session.declined.filter(isAsked),
    attempts: Object.fromEntries(
      Object.entries(session.attempts).filter(([key]) => isAsked(key)),
    ) as Session["attempts"],
    warnings: session.warnings,
  };
}
