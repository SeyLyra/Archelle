import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { db, hasDb } from "./db";
import { cleanAnalysis } from "./my-report";
import { isPlan, type PlanKey } from "./plans";
import type { Analysis } from "./report";

export type StoredReport = { slug: string; archetype: string; plan: PlanKey; analysis: Analysis; createdAt: string };

const hash = (t: string) => createHash("sha256").update(t).digest("hex");
export const SLUG_RE = /^[A-Za-z0-9_-]{16,32}$/;

export async function createReport(archetype: unknown, plan: unknown, analysis: unknown) {
  if (!hasDb) return null;
  const clean = cleanAnalysis(archetype, analysis as Partial<Analysis>);
  if (!clean) return null;
  const slug = randomBytes(12).toString("base64url"); // 16 characters, about 10^28 possibilities
  const token = randomBytes(24).toString("base64url");
  await db().report.create({
    data: { slug, tokenHash: hash(token), archetype: archetype as string, plan: isPlan(plan) ? plan : "essential", analysis: clean },
  });
  return { slug, token };
}

export async function getReport(slug: string): Promise<StoredReport | null> {
  if (!hasDb || !SLUG_RE.test(slug)) return null;
  const r = await db().report.findUnique({ where: { slug } });
  if (!r) return null;
  const analysis = cleanAnalysis(r.archetype, r.analysis as Partial<Analysis>);
  if (!analysis) return null;
  return { slug, archetype: r.archetype, plan: isPlan(r.plan) ? r.plan : "essential", analysis, createdAt: r.createdAt.toISOString() };
}

/** The report, if the secret matches the one given to the device that made it. */
export async function ownedReport(slug: unknown, token: unknown) {
  if (!hasDb || typeof slug !== "string" || !SLUG_RE.test(slug) || typeof token !== "string" || token.length > 64) return null;
  const r = await db().report.findUnique({ where: { slug } });
  if (!r) return null;
  const a = Buffer.from(hash(token));
  const b = Buffer.from(r.tokenHash);
  return a.length === b.length && timingSafeEqual(a, b) ? r : null;
}
