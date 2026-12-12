import { resetPlan, savePlan, saveSale } from "@/app/admin/actions";
import { DateTimeInput, LocalTime, PercentFill, TimeZoneNote } from "@/components/admin/SaleEndsInput";
import { Card, NoDatabase, Notice, field, labelCls, primaryBtn, quietBtn } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { hasDb } from "@/lib/db";
import { PLAN_KEYS } from "@/lib/plans";
import { saleOn } from "@/lib/site-config";
import { getSiteConfig } from "@/lib/site-config-server";

const ERRORS: Record<string, string> = {
  plan: "Please fill in every box. Prices are whole dollars from 1 to 999, with up to 12 lines in “What's included”.",
  "sale-price": "Each sale price has to be lower than that report's normal price (or leave it empty).",
  "sale-date": "Please pick an end time in the future, after the start time.",
  "sale-label": "Please give the sale a short name (up to 40 characters).",
  bad: "Something went wrong. Please try again.",
};

export default async function Pricing({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const c = await getSiteConfig();
  const now = Date.now();
  const on = saleOn(c, now);
  const scheduled = !on && c.saleEndsAt !== null && c.saleEndsAt > now && c.saleStartsAt !== null && c.saleStartsAt > now;
  const live = on || scheduled;

  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-[36px] font-medium leading-tight">Prices &amp; sale</h1>
      {!hasDb && <NoDatabase />}
      {saved && <Notice kind="ok">Saved. The site shows it now.</Notice>}
      {error && <Notice kind="error">{ERRORS[error] ?? ERRORS.bad}</Notice>}

      <Card
        id="sale"
        title="Sale"
        note="During a sale, shoppers see the sale price, the normal price crossed out, the sale's name and the time left. It starts and ends at the same moment for everyone."
      >
        <p className="mb-5 text-[15px]">
          {on && c.saleEndsAt ? (
            <>
              <strong>On now</strong> until <LocalTime ms={c.saleEndsAt} />.
            </>
          ) : scheduled && c.saleStartsAt ? (
            <>
              <strong>Scheduled</strong> to start <LocalTime ms={c.saleStartsAt} />.
            </>
          ) : (
            <>
              <strong>Off.</strong> Set the prices and an end time to start one.
            </>
          )}
        </p>
        <form action={saveSale} className="grid gap-4">
          <div>
            <label htmlFor="sale-label" className={labelCls}>Sale name</label>
            <input id="sale-label" name="saleLabel" defaultValue={c.saleLabel} required maxLength={40} placeholder="Launch price" className={field} />
            <p className="mt-1 text-[13px] text-taupe">Shown on the little tag, e.g. “Launch price” or “Holiday sale”.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {PLAN_KEYS.map((k) => (
              <div key={k}>
                <label htmlFor={`sale-${k}`} className={labelCls}>
                  {c.plans[k].short} sale price (US$, normal ${c.plans[k].price})
                </label>
                <input
                  id={`sale-${k}`}
                  name={`sale-${k}`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={c.plans[k].price - 1}
                  step={1}
                  defaultValue={c.plans[k].salePrice ?? ""}
                  className={field}
                />
              </div>
            ))}
          </div>
          <PercentFill prices={PLAN_KEYS.map((k) => ({ inputId: `sale-${k}`, price: c.plans[k].price }))} />
          <p className="text-[13px] text-taupe">Leave a sale price empty to keep that report at its normal price during the sale.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sale-starts" className={labelCls}>Starts (optional)</label>
              <DateTimeInput id="sale-starts" name="startsAt" initial={live ? c.saleStartsAt : null} className={field} />
              <p className="mt-1 text-[13px] text-taupe">Empty means straight away.</p>
            </div>
            <div>
              <label htmlFor="sale-ends" className={labelCls}>Ends</label>
              <DateTimeInput id="sale-ends" name="endsAt" initial={live ? c.saleEndsAt : null} className={field} />
            </div>
          </div>
          <TimeZoneNote />
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={primaryBtn} disabled={!hasDb}>
              {live ? "Save sale" : "Start sale"}
            </button>
            {live && (
              <button type="submit" name="end" value="1" formNoValidate className={quietBtn} disabled={!hasDb}>
                End sale now
              </button>
            )}
          </div>
        </form>
      </Card>

      {PLAN_KEYS.map((k) => {
        const p = c.plans[k];
        return (
          <Card key={k} id={k} title={p.name} note={k === "signature" ? "Includes the outfit guide and outfit picture." : "Colours, features and the 3 makeup looks."}>
            {saved === k && <Notice kind="ok">Saved.</Notice>}
            <form action={savePlan} className="grid gap-4">
              <input type="hidden" name="key" value={k} />
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={`${k}-price`} className={labelCls}>Normal price (US$)</label>
                  <input id={`${k}-price`} name="price" type="number" inputMode="numeric" min={1} max={999} step={1} defaultValue={p.price} required className={field} />
                </div>
                <div>
                  <label htmlFor={`${k}-name`} className={labelCls}>Full name</label>
                  <input id={`${k}-name`} name="name" defaultValue={p.name} required maxLength={80} className={field} />
                </div>
                <div>
                  <label htmlFor={`${k}-short`} className={labelCls}>Short name</label>
                  <input id={`${k}-short`} name="short" defaultValue={p.short} required maxLength={30} className={field} />
                </div>
              </div>
              <div>
                <label htmlFor={`${k}-pitch`} className={labelCls}>One-line pitch</label>
                <input id={`${k}-pitch`} name="pitch" defaultValue={p.pitch} required maxLength={300} className={field} />
              </div>
              <div>
                <label htmlFor={`${k}-includes`} className={labelCls}>What&apos;s included (one per line)</label>
                <textarea id={`${k}-includes`} name="includes" defaultValue={p.includes.join("\n")} rows={p.includes.length + 2} required className={field} />
                <p className="mt-1 text-[13px] text-taupe">Only describe what the report really has. Changing words here doesn&apos;t change the report itself.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="submit" className={primaryBtn} disabled={!hasDb}>Save {p.short}</button>
                <button type="submit" formAction={resetPlan} formNoValidate className={quietBtn} disabled={!hasDb}>Back to original words &amp; price</button>
              </div>
            </form>
          </Card>
        );
      })}
    </div>
  );
}
