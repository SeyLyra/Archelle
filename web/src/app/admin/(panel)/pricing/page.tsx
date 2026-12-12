import { resetPlan, savePlan, saveSale } from "@/app/admin/actions";
import { LocalTime, SaleEndsInput } from "@/components/admin/SaleEndsInput";
import { Card, NoDatabase, Notice, field, labelCls, primaryBtn, quietBtn } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { hasDb } from "@/lib/db";
import { PLAN_KEYS } from "@/lib/plans";
import { saleOn } from "@/lib/site-config";
import { getSiteConfig } from "@/lib/site-config-server";

const ERRORS: Record<string, string> = {
  plan: "Please fill in every box. Prices are whole dollars from 1 to 999, with up to 12 lines in “What's included”.",
  "sale-price": "The sale price has to be lower than the normal price (or leave it empty for no sale price).",
  "sale-date": "Please pick an end time in the future.",
  bad: "Something went wrong. Please try again.",
};

export default async function Pricing({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const c = await getSiteConfig();
  const on = saleOn(c);

  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-[36px] font-medium leading-tight">Prices &amp; sale</h1>
      {!hasDb && <NoDatabase />}
      {saved && <Notice kind="ok">Saved. The site shows it now.</Notice>}
      {error && <Notice kind="error">{ERRORS[error] ?? ERRORS.bad}</Notice>}

      <Card
        id="sale"
        title="Launch sale"
        note="While the sale runs, shoppers see the sale price, the normal price crossed out, and the time left. It ends at the same moment for everyone, then normal prices come back by themselves."
      >
        <p className="mb-4 text-[15px]">
          {on && c.saleEndsAt ? (
            <>
              <strong>On</strong> until <LocalTime ms={c.saleEndsAt} />.
            </>
          ) : (
            <>
              <strong>Off.</strong> Pick an end time to start one.
            </>
          )}
        </p>
        <form action={saveSale} className="flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1">
            <label htmlFor="sale-ends" className={labelCls}>
              Sale ends
            </label>
            <SaleEndsInput initial={on ? c.saleEndsAt : null} className={field} />
          </div>
          <button type="submit" className={primaryBtn} disabled={!hasDb}>
            {on ? "Save end time" : "Start sale"}
          </button>
          {on && (
            <button type="submit" name="end" value="1" className={quietBtn} disabled={!hasDb}>
              End sale now
            </button>
          )}
        </form>
      </Card>

      {PLAN_KEYS.map((k) => {
        const p = c.plans[k];
        return (
          <Card key={k} id={k} title={p.name} note={k === "signature" ? "Includes the outfit guide and outfit picture." : "Colours, features and the 3 makeup looks."}>
            {saved === k && <Notice kind="ok">Saved.</Notice>}
            <form action={savePlan} className="grid gap-4">
              <input type="hidden" name="key" value={k} />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${k}-name`} className={labelCls}>Full name</label>
                  <input id={`${k}-name`} name="name" defaultValue={p.name} required maxLength={80} className={field} />
                </div>
                <div>
                  <label htmlFor={`${k}-short`} className={labelCls}>Short name</label>
                  <input id={`${k}-short`} name="short" defaultValue={p.short} required maxLength={30} className={field} />
                </div>
                <div>
                  <label htmlFor={`${k}-price`} className={labelCls}>Normal price (US$)</label>
                  <input id={`${k}-price`} name="price" type="number" inputMode="numeric" min={1} max={999} step={1} defaultValue={p.price} required className={field} />
                </div>
                <div>
                  <label htmlFor={`${k}-sale`} className={labelCls}>Sale price (US$)</label>
                  <input id={`${k}-sale`} name="salePrice" type="number" inputMode="numeric" min={1} max={999} step={1} defaultValue={p.salePrice ?? ""} className={field} />
                  <p className="mt-1 text-[13px] text-taupe">Used only while the launch sale runs. Empty means no sale price.</p>
                </div>
              </div>
              <div>
                <label htmlFor={`${k}-pitch`} className={labelCls}>One-line pitch</label>
                <input id={`${k}-pitch`} name="pitch" defaultValue={p.pitch} required maxLength={300} className={field} />
              </div>
              <div>
                <label htmlFor={`${k}-includes`} className={labelCls}>What&apos;s included (one per line)</label>
                <textarea id={`${k}-includes`} name="includes" defaultValue={p.includes.join("\n")} rows={p.includes.length + 1} required className={field} />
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
