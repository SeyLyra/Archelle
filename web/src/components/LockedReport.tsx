import Link from "next/link";
import { PLAN_KEYS } from "@/lib/plans";
import { getSiteConfig } from "@/lib/site-config-server";
import { PlanPrice, SaleNote } from "@/components/PlanPrice";
import { PlanPromise } from "@/components/PlanPromise";
import { SAMPLE_REPORT } from "@/lib/report";

/** Locked preview of the paid report on the free result page (DESIGN.md §6.5, item 6). */
export async function LockedReport({ archetype }: { archetype: string }) {
  const { plans } = await getSiteConfig();
  const preview = SAMPLE_REPORT.palette.flatMap((g) => g.colours);

  return (
    <section aria-labelledby="locked-title" className="overflow-hidden rounded-card border border-line bg-cream shadow-soft">
      {/* Blurred glimpse of a report page (decorative) */}
      <div className="relative h-[150px] overflow-hidden border-b border-line bg-ivory" aria-hidden="true">
        <div className="absolute inset-0 px-6 pt-6 blur-[6px]">
          <div className="h-3 w-24 rounded-chip bg-gold/60" />
          <div className="mt-3 h-6 w-48 rounded-chip bg-espresso/70" />
          <div className="mt-5 flex gap-2">
            {preview.slice(0, 8).map((c) => (
              <span key={c.name} className="size-9 rounded-full" style={{ backgroundColor: c.hex }} />
            ))}
          </div>
          <div className="mt-4 h-2.5 w-full rounded-chip bg-espresso/25" />
          <div className="mt-2 h-2.5 w-4/5 rounded-chip bg-espresso/25" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-11 items-center justify-center rounded-full border border-line bg-ivory text-espresso">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
            </svg>
          </span>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <p className="label-caps text-espresso">The Archelle Report</p>
          <span className="label-caps rounded-chip border border-gold px-2 py-0.5 text-espresso">Early preview</span>
        </div>
        <h2 id="locked-title" className="mt-3 font-serif text-[30px] font-medium leading-tight">
          Your personal photo analysis
        </h2>
        <p className="mt-2 text-[16px]">
          Your archetype is the start. Upload a selfie and get the details that are yours alone.
        </p>
        <SaleNote className="mt-4" />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {PLAN_KEYS.map((k) => {
            const p = plans[k];
            const featured = k === "signature";
            return (
              <div key={k} className={`flex flex-col rounded-card border bg-ivory p-5 ${featured ? "border-espresso shadow-soft" : "border-line"}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-[24px] font-semibold leading-tight">{p.short}</h3>
                  <PlanPrice plan={k} className="font-serif text-[30px] font-medium leading-none" />
                </div>
                <p className="mt-2 text-[15px] text-taupe">{p.pitch}</p>
                <ul className="mt-4 mb-6 grid gap-2 text-[15px]">
                  {p.includes.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="mt-[9px] size-[5px] shrink-0 rounded-full bg-gold" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/report/create?archetype=${archetype}&plan=${k}`}
                  className={`mt-auto flex min-h-[52px] w-full items-center justify-center rounded-card px-6 text-[16px] font-medium transition-[background-color,transform] duration-150 ease-out active:scale-[0.98] ${
                    featured ? "bg-gold text-espresso hover:bg-gold/90" : "border border-espresso/25 text-espresso hover:border-espresso"
                  }`}
                >
                  Get {p.short}
                </Link>
              </div>
            );
          })}
        </div>
        <PlanPromise className="mt-4" />
        <Link
          href="/report/sample"
          className="mt-5 inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4"
        >
          See a sample Signature report
        </Link>
      </div>
    </section>
  );
}
