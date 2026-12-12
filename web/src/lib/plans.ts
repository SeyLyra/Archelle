// The two report plans. Prices are shown in US dollars.

export type PlanKey = "essential" | "signature";
export const PLAN_KEYS: readonly PlanKey[] = ["essential", "signature"];

/** Each AI picture is made once: one makeover per look (every report), and one outfit picture (Signature). */
export const GLAM_PHOTOS = 3;
export const OUTFIT_PHOTOS = 1;

export const PLANS: Record<PlanKey, { name: string; short: string; price: number; pitch: string; includes: string[] }> = {
  essential: {
    name: "The Essential Report",
    short: "Essential",
    price: 9,
    pitch: "Your colours and features, and your makeover in 3 looks.",
    includes: [
      "Your undertone and colour season",
      "Your colour drape: your own photo in your best and worst colours",
      "Your face shape, eyes, lips, brows and contrast",
      "Your 12-colour palette",
      "Your makeover in 3 looks, on your own photo: skin, brows, liner, lashes and lips, with your own hair kept",
      "Every step of each look, so you can do it yourself",
      "3 hairstyles for your face, and your shopping shade list",
    ],
  },
  signature: {
    name: "The Signature Report",
    short: "Signature",
    price: 20,
    pitch: "Everything in Essential, plus your outfit guide and a photo of you, made over and dressed in your archetype's style.",
    includes: [
      "Everything in the Essential Report",
      "Your outfit style guide: shapes, necklines, fabrics and pieces",
      "A photo of you, made over and dressed in your archetype's signature look",
    ],
  },
};

export const isPlan = (v: unknown): v is PlanKey => v === "essential" || v === "signature";

/**
 * Launch sale: one real, fixed end date for everyone (never a timer that restarts per visitor).
 * Set NEXT_PUBLIC_LAUNCH_SALE_ENDS to the end time, e.g. "2026-12-18T23:59:00+07:00".
 * Unset, or once that time has passed, the normal prices above apply.
 * When payments are added, charge priceNow() on the server too.
 */
export const SALE_PRICE: Record<PlanKey, number> = { essential: 7, signature: 18 };
const SALE_ENDS = Date.parse(process.env.NEXT_PUBLIC_LAUNCH_SALE_ENDS ?? "");
export const saleEnds = Number.isFinite(SALE_ENDS) ? SALE_ENDS : null;
export const saleOn = (now = Date.now()) => saleEnds !== null && now < saleEnds;
export const priceNow = (k: PlanKey, now = Date.now()) => (saleOn(now) ? SALE_PRICE[k] : PLANS[k].price);
