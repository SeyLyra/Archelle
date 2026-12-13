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
// Easiest: once a database is connected, add and edit links at /admin/links (no code needed).
// Without a database you can also put the same shape as JSON in the environment variable
// NEXT_PUBLIC_AFFILIATE_LINKS on your host.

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

export type Market = "global" | "local";
export const MARKET_LABEL: Record<Market, string> = { global: "Global brands", local: "Local brands" };

export type AffiliateProduct = { tier: Tier; label: string; url: string; market?: Market };
export type Links = Partial<Record<ShopKey, Partial<Record<SeasonKey | "all", AffiliateProduct[]>>>>;

const IN_CODE: Links = {};

/** Links from the code above plus NEXT_PUBLIC_AFFILIATE_LINKS (used when there is no database). */
export function linksFromEnv(): Links {
  const env = readEnv();
  const out: Links = { ...IN_CODE };
  for (const k of Object.keys(env) as ShopKey[]) out[k] = { ...IN_CODE[k], ...env[k] };
  return out;
}

function readEnv(): Links {
  try {
    const raw = process.env.NEXT_PUBLIC_AFFILIATE_LINKS;
    return raw ? (JSON.parse(raw) as Links) : {};
  } catch {
    return {};
  }
}

const safe = (p: AffiliateProduct) =>
  typeof p?.label === "string" && typeof p?.url === "string" && (/^https:\/\//.test(p.url) || /^\/go\/[\w-]+$/.test(p.url)) && p.tier in TIER_LABEL;

/** Products for one row of her shade list, cheapest first. Empty until links are added. */
export function productsFor(key: ShopKey, season: SeasonKey, links: Links): AffiliateProduct[] {
  const all = [...(links[key]?.[season] ?? []), ...(links[key]?.all ?? [])];
  const order: Tier[] = ["budget", "mid", "luxury"];
  const m = (p: AffiliateProduct) => (p.market === "local" ? 1 : 0);
  return all.filter(safe).sort((a, b) => m(a) - m(b) || order.indexOf(a.tier) - order.indexOf(b.tier));
}

export const AFFILIATE_NOTE = "Some links are affiliate links: if you buy through them, Archelle may earn a small commission, at no extra cost to you.";
