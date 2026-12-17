import "server-only";
import { db, hasDb } from "./db";

export type UsageKind = "analysis" | "glam" | "outfit";

/** Rough AI cost of each kind, in US dollars, for the admin overview (an estimate, not a bill). */
export const EST_COST: Record<UsageKind, number> = { analysis: 0.15, glam: 0.2, outfit: 0.2 };

/**
 * Counts one paid AI call, before it is made, so the daily budget also counts calls still running.
 * Anonymous: only the kind and the time. Never breaks the request.
 */
export async function logUsage(kind: UsageKind) {
  if (!hasDb) return;
  await db()
    .usageEvent.create({ data: { kind } })
    .catch((e) => console.error("Could not count usage", e));
}
