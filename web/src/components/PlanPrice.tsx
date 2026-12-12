"use client";

import { useEffect, useState } from "react";
import { useSiteConfig } from "@/components/SiteConfig";
import type { PlanKey } from "@/lib/plans";
import { priceNow, saleOn } from "@/lib/site-config";

/** The time on her device, updated each minute; null until mounted, so server and client render the same. */
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/** The plan's price, with the normal price struck through during a sale or with a discount code. */
export function PlanPrice({ plan, withCode, className = "" }: { plan: PlanKey; withCode?: number; className?: string }) {
  const now = useNow();
  const c = useSiteConfig();
  const base = c.plans[plan].price;
  const current = withCode ?? (now === null ? base : priceNow(c, plan, now));
  const sale = current < base;
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      {sale && (
        <s className="text-[0.6em] font-normal text-taupe">
          <span className="sr-only">Was </span>${base}
        </s>
      )}
      <span>
        {sale && <span className="sr-only">now </span>}${current}
      </span>
    </span>
  );
}

function timeLeft(ms: number) {
  const m = Math.max(1, Math.ceil(ms / 60_000));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  if (d) return `${d} day${d > 1 ? "s" : ""}${h ? ` ${h} hr` : ""} left`;
  if (h) return `${h} hr ${m % 60} min left`;
  return `${m} min left`;
}

/** "Launch price · Until 18 Dec · 2 days 4 hr left". Shows nothing when there is no sale. */
export function SaleNote({ className = "" }: { className?: string }) {
  const now = useNow();
  const c = useSiteConfig();
  if (now === null || c.saleEndsAt === null || !saleOn(c, now)) return null;
  const saleEnds = c.saleEndsAt;
  const date = new Date(saleEnds).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] ${className}`}>
      <span className="label-caps rounded-chip border border-gold px-2 py-0.5 text-espresso">{c.saleLabel}</span>
      <span>
        Until {date} · <span className="tabular-nums">{timeLeft(saleEnds - now)}</span>
      </span>
    </p>
  );
}
