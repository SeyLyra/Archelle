import { z } from "zod";
import { db } from "@/lib/db";
import { sendReportEmail, siteOrigin } from "@/lib/report-email";
import { createReport } from "@/lib/report-store";
import { clientIp, rateLimiter } from "@/lib/guard";
import { previewAllowed } from "@/lib/preview";

const Email = z.string().trim().toLowerCase().email().max(120);

export const runtime = "nodejs";

// Saving a report can send an email: 20 per visitor per hour, and invite-only until payment exists.
const tooMany = rateLimiter(20, 3_600_000);

/** Saves a report's text (never photos) and returns its private link and the secret for this device. */
export async function POST(request: Request) {
  if (!previewAllowed(request)) return Response.json({ error: "invite_only" }, { status: 403 });
  if (tooMany(clientIp(request))) return Response.json({ error: "busy" }, { status: 429 });
  const raw = await request.text();
  if (raw.length > 20_000) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    const body = JSON.parse(raw) as { archetype?: unknown; plan?: unknown; analysis?: unknown; email?: unknown };
    const saved = await createReport(body.archetype, body.plan, body.analysis);
    if (!saved) return Response.json({ error: "unavailable" }, { status: 503 });
    // Delivery: if she gave her email while making the report, send her the link now.
    // The report is saved either way; a failed email never stops it opening.
    const email = Email.safeParse(body.email);
    let emailed: "sent" | "not_configured" | "failed" | undefined;
    if (email.success) {
      const row = await db().report.findUnique({ where: { slug: saved.slug } });
      emailed = row ? await sendReportEmail(row, email.data, siteOrigin(request)).catch(() => "failed" as const) : "failed";
    }
    return Response.json({ ...saved, emailed });
  } catch (e) {
    if (e instanceof SyntaxError) return Response.json({ error: "bad_request" }, { status: 400 });
    console.error("Could not save report", e);
    return Response.json({ error: "failed" }, { status: 500 });
  }
}
