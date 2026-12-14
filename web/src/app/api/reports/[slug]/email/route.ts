import { z } from "zod";
import { ownedReport } from "@/lib/report-store";
import { sendReportEmail, siteOrigin } from "@/lib/report-email";

export const runtime = "nodejs";

const MAX_SENDS = 5;
const Body = z.object({ token: z.string().max(64), email: z.string().trim().toLowerCase().email().max(120) });

/** Emails her the private link to her report. Only from the device that made it, and at most 5 times. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsed = Body.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "bad_email" }, { status: 400 });
  const r = await ownedReport(slug, parsed.data.token);
  if (!r) return Response.json({ error: "not_found" }, { status: 404 });
  if (r.emailsSent >= MAX_SENDS) return Response.json({ error: "too_many" }, { status: 429 });

  const result = await sendReportEmail(r, parsed.data.email, siteOrigin(request));
  if (result === "not_configured") return Response.json({ error: "not_configured" }, { status: 503 });
  if (result === "failed") return Response.json({ error: "failed" }, { status: 502 });
  return Response.json({ ok: true });
}
