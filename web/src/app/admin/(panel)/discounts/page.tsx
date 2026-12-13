import { addCode, updateCode } from "@/app/admin/actions";
import { DateTimeInput, LocalTime, TimeZoneNote } from "@/components/admin/SaleEndsInput";
import { Card, NoDatabase, Notice, field, labelCls, primaryBtn, quietBtn } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { db, hasDb } from "@/lib/db";
import { codeProblem, describeCode } from "@/lib/discount";
import { PLAN_KEYS } from "@/lib/plans";
import { getSiteConfig } from "@/lib/site-config-server";

const ERRORS: Record<string, string> = {
  code: "Please check the boxes: the code needs 3+ letters or numbers, percent off is 1 to 90, and the end must be after the start.",
  taken: "That code already exists. Please pick another.",
};
const STATUS = { not_found: "Off", not_started: "Scheduled", expired: "Ended", used_up: "Used up" } as const;

type CodeRow = Awaited<ReturnType<ReturnType<typeof db>["discountCode"]["findMany"]>>[number];

function Fields({ id, v, names }: { id: string; v?: CodeRow; names: Record<string, string> }) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-code`} className={labelCls}>Code</label>
          <input id={`${id}-code`} name="code" defaultValue={v?.code} required minLength={3} maxLength={32} placeholder="WELCOME10" autoCapitalize="characters" className={`${field} uppercase`} />
        </div>
        <div>
          <label htmlFor={`${id}-kind`} className={labelCls}>Type</label>
          <select id={`${id}-kind`} name="kind" defaultValue={v?.amountOff ? "amount" : "percent"} className={field}>
            <option value="percent">% off</option>
            <option value="amount">$ off</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-value`} className={labelCls}>Amount</label>
          <input id={`${id}-value`} name="value" type="number" inputMode="numeric" min={1} max={999} step={1} defaultValue={v?.percentOff ?? v?.amountOff ?? ""} required placeholder="10" className={field} />
        </div>
        <div>
          <label htmlFor={`${id}-plan`} className={labelCls}>Works on</label>
          <select id={`${id}-plan`} name="plan" defaultValue={v?.plan ?? "all"} className={field}>
            <option value="all">Both reports</option>
            {PLAN_KEYS.map((k) => <option key={k} value={k}>{names[k]} only</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-max`} className={labelCls}>Max uses (optional)</label>
          <input id={`${id}-max`} name="maxUses" type="number" inputMode="numeric" min={1} step={1} defaultValue={v?.maxUses ?? ""} placeholder="No limit" className={field} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-starts`} className={labelCls}>Starts (optional)</label>
          <DateTimeInput id={`${id}-starts`} name="startsAt" initial={v?.startsAt?.getTime() ?? null} className={field} />
        </div>
        <div>
          <label htmlFor={`${id}-ends`} className={labelCls}>Ends (optional)</label>
          <DateTimeInput id={`${id}-ends`} name="endsAt" initial={v?.endsAt?.getTime() ?? null} className={field} />
        </div>
      </div>
      <TimeZoneNote />
      <label className="flex min-h-[44px] items-start gap-2 text-[15px]">
        <input type="checkbox" name="stackWithSale" defaultChecked={v?.stackWithSale ?? false} className="mt-1 size-[18px] accent-espresso" />
        <span>
          Also works on top of a sale price
          <span className="block text-[13px] text-taupe">Off: during a sale she simply gets whichever price is lower.</span>
        </span>
      </label>
      <label className="flex min-h-[44px] items-start gap-2 text-[15px]">
        <input type="checkbox" name="forReturning" defaultChecked={v?.forReturning ?? false} className="mt-1 size-[18px] accent-espresso" />
        <span>
          Offer it to returning customers
          <span className="block text-[13px] text-taupe">Shown on the last page of every paid report, for her next one (after a hair change, a move, or to try another archetype). If several codes are ticked, the newest one that is on is shown.</span>
        </span>
      </label>
      <label className="flex min-h-[44px] items-center gap-2 text-[15px]">
        <input type="checkbox" name="active" defaultChecked={v?.active ?? true} className="size-[18px] accent-espresso" />
        Code is on
      </label>
    </div>
  );
}

export default async function Discounts({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const config = await getSiteConfig();
  const names = { essential: config.plans.essential.short, signature: config.plans.signature.short };
  const codes = hasDb ? await db().discountCode.findMany({ orderBy: { createdAt: "desc" } }) : [];

  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-[36px] font-medium leading-tight">Discount codes</h1>
      {!hasDb && <NoDatabase />}
      {saved && <Notice kind="ok">Saved.</Notice>}
      {error && <Notice kind="error">{ERRORS[error] ?? ERRORS.code}</Notice>}

      <Card
        id="add"
        title="Make a code"
        note={
          <>
            She types it under “Choose your report”, or you share a link that applies it for her:{" "}
            <span className="whitespace-nowrap">yoursite.com/report/create?code=WELCOME10</span>. Prices never go below $1.
          </>
        }
      >
        <form action={addCode} className="grid gap-4">
          <Fields id="new" names={names} />
          <div>
            <button type="submit" className={primaryBtn} disabled={!hasDb}>Make code</button>
          </div>
        </form>
      </Card>

      {codes.length > 0 && (
        <Card title="Your codes" note="“Used” starts counting once payments are switched on.">
          <div className="grid gap-4">
            {codes.map((c) => {
              const problem = codeProblem({ ...c, startsAt: c.startsAt?.getTime() ?? null, endsAt: c.endsAt?.getTime() ?? null });
              return (
                <details key={c.id} id={c.id} className="scroll-mt-24 rounded-card border border-line bg-ivory p-4">
                  <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[15px]">
                    <span>
                      <span className="font-medium tracking-wide">{c.code}</span>
                      <span className="text-taupe"> · {describeCode(c, names)}{c.forReturning ? " · for returning customers" : ""}</span>
                    </span>
                    <span className="tabular-nums text-taupe">
                      {problem ? STATUS[problem] : "On"}
                      {c.endsAt && !problem && <> · until <LocalTime ms={c.endsAt.getTime()} /></>} · used {c.uses}
                      {c.maxUses ? ` of ${c.maxUses}` : ""}
                    </span>
                  </summary>
                  <form action={updateCode} className="mt-4 grid gap-4">
                    <input type="hidden" name="id" value={c.id} />
                    <Fields id={c.id} v={c} names={names} />
                    <div className="flex flex-wrap gap-3">
                      <button type="submit" className={primaryBtn}>Save</button>
                      <button type="submit" name="delete" value="1" formNoValidate className={quietBtn}>Delete</button>
                    </div>
                  </form>
                </details>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
