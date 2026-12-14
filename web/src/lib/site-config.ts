// What the owner can change in /admin: plan words and prices, the launch sale, and shop links.
// Safe to import anywhere (no database code here). The server loads it in site-config-server.ts.

import { linksFromEnv, type Links } from "./affiliate";
import { PLANS, SALE_PRICE, type PlanInfo, type PlanKey } from "./plans";

export type PlanSettings = PlanInfo & { salePrice: number | null };

export type SiteConfig = {
  plans: Record<PlanKey, PlanSettings>;
  /** The sale's name, shown on its tag (e.g. "Launch price"). */
  saleLabel: string;
  /** When the sale starts (null: straight away) and ends (null: no sale), in ms since 1970. */
  saleStartsAt: number | null;
  saleEndsAt: number | null;
  links: Links;
  /** A discount code offered on the last page of paid reports, for her next report. */
  comeback: { code: string; text: string } | null;
  /** Where shoppers can write to us (Terms, Privacy and Refunds pages). */
  contactEmail: string | null;
};

/**
 * Before anything is saved in /admin (or with no database): the prices in plans.ts and no sale.
 * Sales are started, scheduled and ended in /admin → Prices & sale. The sale prices here are only
 * the suggested starting values for that form.
 */
export function defaultConfig(): SiteConfig {
  return {
    plans: {
      essential: { ...PLANS.essential, salePrice: SALE_PRICE.essential },
      signature: { ...PLANS.signature, salePrice: SALE_PRICE.signature },
    },
    saleLabel: "Launch price",
    saleStartsAt: null,
    saleEndsAt: null,
    links: linksFromEnv(),
    comeback: null,
    contactEmail: process.env.CONTACT_EMAIL?.trim() || null,
  };
}

export const saleOn = (c: SiteConfig, now = Date.now()) =>
  c.saleEndsAt !== null && now < c.saleEndsAt && (c.saleStartsAt === null || now >= c.saleStartsAt);

/** What she pays right now. Payments must charge this, worked out on the server. */
export function priceNow(c: SiteConfig, k: PlanKey, now = Date.now()) {
  const p = c.plans[k];
  return saleOn(c, now) && p.salePrice !== null && p.salePrice < p.price ? p.salePrice : p.price;
}
