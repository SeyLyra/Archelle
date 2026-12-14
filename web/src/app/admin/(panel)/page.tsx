import Link from "next/link";
import { Card, NoDatabase, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { db, hasDb } from "@/lib/db";
import { PLAN_KEYS } from "@/lib/plans";
import { priceNow, saleOn } from "@/lib/site-config";
import { getSiteConfig } from "@/lib/site-config-server";
import { EST_COST, type UsageKind } from "@/lib/usage";
import { LocalTime } from "@/components/admin/SaleEndsInput";

const KINDS: { kind: UsageKind; label: string }[] = [
  { kind: "analysis", label: "Photo readings" },
  { kind: "glam", label: "Makeup pictures" },
  { kind: "outfit", label: "Outfit pictures" },
];
const WINDOWS = [
  { days: 1, label: "Last 24 hours" },
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
];

async function stats() {
  const now = Date.now();
  return Promise.all(
    WINDOWS.map(async (w) => {
      const rows = await db().usageEvent.groupBy({ by: ["kind"], where: { createdAt: { gte: new Date(now - w.days * 864e5) } }, _count: true });
      const count = Object.fromEntries(rows.map((r) => [r.kind, r._count])) as Partial<Record<UsageKind, number>>;
      const cost = KINDS.reduce((s, k) => s + (count[k.kind] ?? 0) * EST_COST[k.kind], 0);
      return { ...w, count, cost };
    }),
  );
}

export default async function Overview({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const config = await getSiteConfig();
  const usage = hasDb ? await stats().catch(() => null) : null;
  const reports = hasDb
    ? await Promise.all([
        ...WINDOWS.map((w) => db().report.count({ where: { createdAt: { gte: new Date(Date.now() - w.days * 864e5) } } })),
        db().report.count(),
        db().report.count({ where: { plan: "signature" } }),
        db().report.aggregate({ _sum: { emailsSent: true } }),
      ]).catch(() => null)
    : null;
  const links = hasDb
    ? await db().affiliateLink.findMany({ orderBy: { clicks: "desc" }, take: 5, select: { id: true, label: true, clicks: true } }).catch(() => [])
    : [];

  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-[36px] font-medium leading-tight">Overview</h1>
      {(!hasDb || error === "no-db") && <NoDatabase />}
      {hasDb && !usage && <Notice kind="error">Couldn&apos;t reach the database just now. Please refresh in a minute.</Notice>}

      <Card title="Prices right now" note={<Link href="/admin/pricing" className="underline underline-offset-4">Change prices and the sale</Link>}>
        <dl className="grid gap-3 sm:grid-cols-2">
          {PLAN_KEYS.map((k) => (
            <div key={k} className="rounded-card border border-line bg-ivory p-4">
              <dt className="text-[15px] text-taupe">{config.plans[k].name}</dt>
              <dd className="mt-1 font-serif text-[30px] font-medium">${priceNow(config, k)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[15px]">
          {saleOn(config) && config.saleEndsAt ? (
            <>Launch sale is on until <LocalTime ms={config.saleEndsAt} />.</>
          ) : (
            "No sale running."
          )}
        </p>
      </Card>

      {reports && (
        <Card title="Reports" note="Reports saved with a private link. Deleted reports aren't counted.">
          <dl className="grid grid-cols-2 gap-4 text-[15px] sm:grid-cols-3">
            {[
              ...WINDOWS.map((w, i) => [w.label, reports[i] as number] as const),
              ["All time", reports[3] as number] as const,
              ["Signature", reports[4] as number] as const,
              ["Report links emailed", ((reports[5] as { _sum: { emailsSent: number | null } })._sum.emailsSent ?? 0)] as const,
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-taupe">{k}</dt>
                <dd className="mt-1 font-serif text-[28px] tabular-nums leading-none">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}

      {usage && (
        <Card title="AI use" note="Counted each time the AI reads photos or makes a picture. Cost is a rough estimate; your OpenRouter activity page has the exact amounts.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-line text-taupe">
                  <th scope="col" className="py-2 pr-4 font-normal" />
                  {usage.map((w) => (
                    <th key={w.days} scope="col" className="py-2 pr-4 font-normal">
                      {w.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {KINDS.map((k) => (
                  <tr key={k.kind} className="border-b border-line">
                    <th scope="row" className="py-2 pr-4 font-normal">
                      {k.label}
                    </th>
                    {usage.map((w) => (
                      <td key={w.days} className="py-2 pr-4">
                        {w.count[k.kind] ?? 0}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="py-2 pr-4 font-medium">
                    Estimated AI cost
                  </th>
                  {usage.map((w) => (
                    <td key={w.days} className="py-2 pr-4 font-medium">
                      ${w.cost.toFixed(2)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {hasDb && (
        <Card title="Top shop links" note={<Link href="/admin/links" className="underline underline-offset-4">Manage shop links</Link>}>
          {links.length ? (
            <ol className="grid gap-2 text-[15px]">
              {links.map((l) => (
                <li key={l.id} className="flex justify-between gap-4 border-b border-line pb-2">
                  <span>{l.label}</span>
                  <span className="tabular-nums text-taupe">{l.clicks} clicks</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[15px] text-taupe">No shop links yet. Add them once your affiliate programme is approved.</p>
          )}
        </Card>
      )}
    </div>
  );
}
