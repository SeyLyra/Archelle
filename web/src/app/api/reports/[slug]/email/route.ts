import { z } from "zod";
import { getArchetype } from "@/lib/archetypes";
import { db } from "@/lib/db";
import { ownedReport } from "@/lib/report-store";
import { escapeHtml, sendEmail } from "@/lib/send-email";
import { buildReport } from "@/lib/report";
import type { Analysis } from "@/lib/report";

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

  const a = getArchetype(r.archetype)!;
  const report = buildReport(r.archetype, r.analysis as unknown as Analysis);
  const origin = process.env.SITE_URL?.replace(/\/$/, "") || new URL(request.url).origin;
  const link = `${origin}/r/${slug}`;
  const facts: [string, string][] = [
    ["Season", report.season.result],
    ["Undertone", report.undertone.result],
    ["Face shape", report.faceShape.result],
    ["Everyday lip", report.tryOn.everyday.name],
  ];
  const subject = `Your Archelle report: ${a.title}`;
  const text = [
    `Your report is ready: ${a.title}, ${a.name}.`,
    "",
    ...facts.map(([k, v]) => `${k}: ${v}`),
    "",
    `Open your full report: ${link}`,
    "",
    "Keep this link private: anyone with it can read your report. Your photos and AI pictures stay on the device you made it on (and in your PDF).",
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#FAF7F2;font-family:Georgia,serif;color:#2B2420">
<div style="max-width:480px;margin:0 auto;padding:40px 24px">
<p style="font:12px/1 Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#8A6A3F;margin:0">Archelle</p>
<h1 style="font-weight:500;font-size:34px;line-height:1.1;margin:18px 0 4px">${escapeHtml(a.title)}</h1>
<p style="font-style:italic;font-size:18px;color:#8A6A3F;margin:0 0 24px">${escapeHtml(a.name)}</p>
<table style="width:100%;border-top:1px solid #E8DFD3;font:15px/1.5 Arial,sans-serif;margin-bottom:28px">
${facts.map(([k, v]) => `<tr><td style="padding:8px 0;color:#7A6A5E">${escapeHtml(k)}</td><td style="padding:8px 0;text-align:right">${escapeHtml(v)}</td></tr>`).join("")}
</table>
<a href="${escapeHtml(link)}" style="display:inline-block;background:#B8976A;color:#2B2420;text-decoration:none;font:500 16px Arial,sans-serif;padding:14px 28px;border-radius:12px">Open my report</a>
<p style="font:13px/1.5 Arial,sans-serif;color:#7A6A5E;margin-top:28px">Keep this link private: anyone with it can read your report. Your photos and AI pictures stay on the device you made it on, and in your PDF.</p>
</div></body></html>`;

  const result = await sendEmail(parsed.data.email, subject, html, text);
  if (result === "not_configured") return Response.json({ error: "not_configured" }, { status: 503 });
  if (result === "failed") return Response.json({ error: "failed" }, { status: 502 });
  await db().report.update({ where: { slug }, data: { email: parsed.data.email, emailsSent: { increment: 1 } } });
  return Response.json({ ok: true });
}
