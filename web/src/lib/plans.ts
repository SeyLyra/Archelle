// The two report plans. Prices are shown in US dollars.

export type PlanKey = "essential" | "signature";
export const PLAN_KEYS: readonly PlanKey[] = ["essential", "signature"];

/** Each AI picture is made once: one makeover per look (every report), and one outfit picture (Signature). */
export const GLAM_PHOTOS = 3;
export const OUTFIT_PHOTOS = 1;

export type PlanInfo = { name: string; short: string; price: number; pitch: string; includes: string[] };

/** The starting words and prices. Once a database is connected, /admin can change them. */
export const PLANS: Record<PlanKey, PlanInfo> = {
  essential: {
    name: "The Essential Report",
    short: "Essential",
    price: 9,
    pitch: "Your colours and features, and your makeover in 3 looks.",
    includes: [
      "Your undertone and colour season",
      "Your colour drape: your own photo in your best and worst colours",
      "Your face shape and features: eyes, brows, cheekbones, nose, lips, jaw and contrast",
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

/** Launch-sale prices used when there is no database (the admin page sets them otherwise). */
export const SALE_PRICE: Record<PlanKey, number> = { essential: 7, signature: 18 };
