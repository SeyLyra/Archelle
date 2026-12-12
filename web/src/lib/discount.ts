// Discount codes: the pricing rules. Safe to import anywhere (no database code here).
// When payments are added, the server must work out the price with quote() again; never trust
// a price sent from the browser.

import { PLAN_KEYS, type PlanKey } from "./plans";
import { priceNow, saleOn, type SiteConfig } from "./site-config";

export type Code = {
  code: string;
  percentOff: number | null;
  amountOff: number | null;
  plan: string; // "all" | PlanKey
  stackWithSale: boolean;
  startsAt: number | null;
  endsAt: number | null;
  maxUses: number | null;
  uses: number;
  active: boolean;
};

export type CodeProblem = "not_found" | "not_started" | "expired" | "used_up";

/** Capitals, letters and numbers only (with - or _), so "welcome10 " and "WELCOME10" match. */
export const cleanCode = (s: string) => s.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 32);

export function codeProblem(c: Code | null, now = Date.now()): CodeProblem | null {
  if (!c || !c.active) return "not_found";
  if (c.startsAt !== null && now < c.startsAt) return "not_started";
  if (c.endsAt !== null && now >= c.endsAt) return "expired";
  if (c.maxUses !== null && c.uses >= c.maxUses) return "used_up";
  return null;
}

const off = (c: Code, price: number) =>
  Math.max(1, c.percentOff ? Math.round(price * (1 - c.percentOff / 100)) : price - (c.amountOff ?? 0));

/** What she pays for one plan with this code: never below $1, and never more than without it. */
export function quote(config: SiteConfig, plan: PlanKey, c: Code | null, now = Date.now()) {
  const normal = config.plans[plan].price;
  const current = priceNow(config, plan, now);
  if (!c || codeProblem(c, now) || (c.plan !== "all" && c.plan !== plan)) return { price: current, withCode: false };
  // Without stacking, the code works from the normal price, so she simply gets the better deal.
  const withCode = c.stackWithSale || !saleOn(config, now) ? off(c, current) : off(c, normal);
  return withCode < current ? { price: withCode, withCode: true } : { price: current, withCode: false };
}

export const quoteAll = (config: SiteConfig, c: Code | null, now = Date.now()) =>
  Object.fromEntries(PLAN_KEYS.map((k) => [k, quote(config, k, c, now)])) as Record<PlanKey, ReturnType<typeof quote>>;

/** "20% off" or "$5 off", plus which report it is for. */
export function describeCode(c: Pick<Code, "percentOff" | "amountOff" | "plan">, names: Record<PlanKey, string>) {
  const amount = c.percentOff ? `${c.percentOff}% off` : `$${c.amountOff ?? 0} off`;
  return c.plan === "all" ? amount : `${amount} ${names[c.plan as PlanKey] ?? ""}`.trim();
}
