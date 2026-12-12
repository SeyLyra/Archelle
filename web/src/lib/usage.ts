import "server-only";
import { db, hasDb } from "./db";

export type UsageKind = "analysis" | "glam" | "outfit";

/** Rough AI cost of each kind, in US dollars, for the admin overview (an estimate, not a bill). */
export const EST_COST: Record<UsageKind, number> = { analysis: 0.15, glam: 0.2, outfit: 0.2 };

/** Counts one paid AI call. Anonymous: only the kind and the time. Never blocks or breaks the request. */
export function logUsage(kind: UsageKind) {
  if (!hasDb) return;
  db()
    .usageEvent.create({ data: { kind } })
    .catch((e) => console.error("Could not count usage", e));
}
