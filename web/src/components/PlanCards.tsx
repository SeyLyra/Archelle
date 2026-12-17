import Link from "next/link";
import { PLAN_KEYS, type PlanKey } from "@/lib/plans";
import { getSiteConfig } from "@/lib/site-config-server";
import { PlanPrice } from "@/components/PlanPrice";

/** The two plans side by side, with their prices and what each includes. */
export async function PlanCards({
  href,
  cta,
  className = "",
}: {
  href: (k: PlanKey) => string;
  cta?: (short: string) => string;
  className?: string;
}) {
  const { plans } = await getSiteConfig();
  return (
    <div className={`grid gap-4 md:grid-cols-2 ${className}`}>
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
              href={href(k)}
              className={`mt-auto flex min-h-[52px] w-full items-center justify-center rounded-card px-6 text-[16px] font-medium transition-[background-color,transform] duration-150 ease-out active:scale-[0.98] ${
                featured ? "bg-gold text-espresso hover:bg-gold/90" : "border border-espresso/25 text-espresso hover:border-espresso"
              }`}
            >
              {cta ? cta(p.short) : `Get ${p.short}`}
            </Link>
          </div>
        );
      })}
    </div>
  );
}
