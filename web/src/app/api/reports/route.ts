import { createReport } from "@/lib/report-store";

export const runtime = "nodejs";

// A small safety net: 20 saved reports per visitor per hour on the live site.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
}

/** Saves a report's text (never photos) and returns its private link and the secret for this device. */
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (process.env.VERCEL && tooMany(ip)) return Response.json({ error: "busy" }, { status: 429 });
  const raw = await request.text();
  if (raw.length > 20_000) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    const body = JSON.parse(raw) as { archetype?: unknown; plan?: unknown; analysis?: unknown };
    const saved = await createReport(body.archetype, body.plan, body.analysis);
    if (!saved) return Response.json({ error: "unavailable" }, { status: 503 });
    return Response.json(saved);
  } catch (e) {
    if (e instanceof SyntaxError) return Response.json({ error: "bad_request" }, { status: 400 });
    console.error("Could not save report", e);
    return Response.json({ error: "failed" }, { status: 500 });
  }
}
