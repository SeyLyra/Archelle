// Affiliate links for the shade list ("Take this shopping").
//
// FOR THE OWNER: nothing shows until you add links here. Once your affiliate programme is approved,
// add products under a shade-list row and a season (or "all" for every season), for example:
//
//   blush: {
//     "warm-autumn": [
//       { tier: "budget", label: "Brand Name Peach Blush", url: "https://your-affiliate-link" },
//       { tier: "luxury", label: "Brand Name Cream Blush in Apricot", url: "https://your-affiliate-link" },
//     ],
//   },
//
// You can also set them without touching code: put the same shape as JSON in the environment
// variable NEXT_PUBLIC_AFFILIATE_LINKS on your host. A settings page can fill this in later.

import type { SeasonKey } from "./report-library";

export const SHOP_KEYS = [
  "foundation",
  "bronzer",
  "blush",
  "highlighter",
  "eyeshadow",
  "liner",
  "brows",
  "lipEveryday",
  "lipStatement",
] as const;
export type ShopKey = (typeof SHOP_KEYS)[number];

export type Tier = "budget" | "mid" | "luxury";
export const TIER_LABEL: Record<Tier, string> = { budget: "Budget", mid: "Mid-range", luxury: "High-end" };

export type AffiliateProduct = { tier: Tier; label: string; url: string };
type Links = Partial<Record<ShopKey, Partial<Record<SeasonKey | "all", AffiliateProduct[]>>>>;

const IN_CODE: Links = {};

function fromEnv(): Links {
  try {
    const raw = process.env.NEXT_PUBLIC_AFFILIATE_LINKS;
    return raw ? (JSON.parse(raw) as Links) : {};
  } catch {
    return {};
  }
}

const safe = (p: AffiliateProduct) =>
  typeof p?.label === "string" && typeof p?.url === "string" && /^https:\/\//.test(p.url) && p.tier in TIER_LABEL;

/** Products for one row of her shade list, cheapest first. Empty until links are added. */
export function productsFor(key: ShopKey, season: SeasonKey): AffiliateProduct[] {
  const env = fromEnv();
  const all = [...(env[key]?.[season] ?? IN_CODE[key]?.[season] ?? []), ...(env[key]?.all ?? IN_CODE[key]?.all ?? [])];
  const order: Tier[] = ["budget", "mid", "luxury"];
  return all.filter(safe).sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier));
}

export const AFFILIATE_NOTE = "Some links are affiliate links: if you buy through them, Archelle may earn a small commission, at no extra cost to you.";
