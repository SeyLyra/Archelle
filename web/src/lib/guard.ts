import "server-only";
import { db, hasDb } from "./db";
import type { UsageKind } from "./usage";

// Protects the routes that spend money (OpenRouter for AI, Resend for email) on the live site,
// whatever the host is: Hetzner, Docker or Vercel.

/** True on the live site (a production build), false while you test with `npm run dev`. */
export const isLive = () => process.env.NODE_ENV === "production";

/** Free practice mode: only ever on your own computer, never on the live site. */
export const fakeMode = () => process.env.ARCHELLE_FAKE_SERVICES === "1" && !isLive();

/** The visitor's address. Behind Caddy (or Vercel) the last address is the one the proxy saw. */
export function clientIp(request: Request): string {
  if (process.env.VERCEL) return request.headers.get("x-real-ip") ?? "unknown";
  return request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
}

/** A per-visitor limit: at most `max` requests in `windowMs`. Returns a check that is true when over. */
export function rateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (ip: string) => {
    const now = Date.now();
    if (hits.size > 10_000) {
      for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    }
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(ip, recent);
    return isLive() && recent.length > max;
  };
}

const num = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

/**
 * The whole site's AI budget for the last 24 hours, so no one can drain the OpenRouter credit,
 * however many addresses they use. Set AI_DAILY_ANALYSES and AI_DAILY_IMAGES to change it.
 * Fails closed: if the count can't be read on the live site, the AI call is refused.
 */
export async function overDailyBudget(kind: UsageKind): Promise<boolean> {
  if (!isLive()) return false;
  if (!hasDb) return true;
  const images = kind !== "analysis";
  const limit = images ? num(process.env.AI_DAILY_IMAGES, 100) : num(process.env.AI_DAILY_ANALYSES, 30);
  try {
    const count = await db().usageEvent.count({
      where: {
        createdAt: { gte: new Date(Date.now() - 86_400_000) },
        kind: images ? { in: ["glam", "outfit"] } : "analysis",
      },
    });
    return count >= limit;
  } catch (e) {
    console.error("Could not read the AI budget", e);
    return true;
  }
}
