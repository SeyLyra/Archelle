import { db } from "@/lib/db";
import { isPlan } from "@/lib/plans";
import { ownedReport } from "@/lib/report-store";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ slug: string }> };
const body = async (r: Request) => (await r.json().catch(() => ({}))) as { token?: unknown; plan?: unknown };

/** Change the plan (until payments set it). Only the device that made the report can. */
export async function PATCH(request: Request, { params }: Ctx) {
  const { slug } = await params;
  const b = await body(request);
  const r = await ownedReport(slug, b.token);
  if (!r) return Response.json({ error: "not_found" }, { status: 404 });
  if (!isPlan(b.plan)) return Response.json({ error: "bad_request" }, { status: 400 });
  await db().report.update({ where: { slug }, data: { plan: b.plan } });
  return Response.json({ ok: true });
}

/** Delete the report from the server. Only the device that made it can. */
export async function DELETE(request: Request, { params }: Ctx) {
  const { slug } = await params;
  const r = await ownedReport(slug, (await body(request)).token);
  if (!r) return Response.json({ error: "not_found" }, { status: 404 });
  await db().report.delete({ where: { slug } });
  return Response.json({ ok: true });
}
