// The two report plans. Prices are shown in US dollars.

export type PlanKey = "essential" | "signature";
export const PLAN_KEYS: readonly PlanKey[] = ["essential", "signature"];

/** AI pictures a Signature report includes, per kind. */
export const AI_PHOTOS_PER_REPORT = 3;

export const PLANS: Record<PlanKey, { name: string; short: string; price: number; pitch: string; includes: string[] }> = {
  essential: {
    name: "The Essential Report",
    short: "Essential",
    price: 9,
    pitch: "Your colours, features and makeup, read from your photo.",
    includes: [
      "Your undertone and colour season",
      "Your colour drape: your own photo in your best and worst colours",
      "Your face shape, eyes, lips, brows and contrast",
      "Your 12-colour palette",
      "3 makeup looks with face charts in your shades",
      "Try each look on your own photo",
      "3 hairstyles for your face, and your shopping shade list",
    ],
  },
  signature: {
    name: "The Signature Report",
    short: "Signature",
    price: 15,
    pitch: "Everything in Essential, plus AI photos of you in full glam and in your outfits.",
    includes: [
      "Everything in the Essential Report",
      `${AI_PHOTOS_PER_REPORT} photo-real full-glam pictures of you, made by AI`,
      "Your outfit style guide: shapes, necklines, fabrics and pieces",
      `${AI_PHOTOS_PER_REPORT} AI pictures of you dressed in your archetype's style`,
    ],
  },
};

export const isPlan = (v: unknown): v is PlanKey => v === "essential" || v === "signature";
