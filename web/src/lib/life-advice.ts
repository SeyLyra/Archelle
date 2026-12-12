// Advice that depends on her real life (climate, days, height, hair texture) and her real hair.
// Written text only: the report picks lines from here, it never makes them up.

import type { Life } from "./report";
import type { HairLength, HairTexture } from "./report-features";

export const CLIMATE_TIP: Record<NonNullable<Life["climate"]>, string> = {
  tropical:
    "Hot and humid: swap heavy fabrics for linen, cotton voile, silk crepe and light rayon in the same colours. Keep the shapes, lose the layers, and choose a sweat-proof base and cream blush that melts in.",
  four_seasons:
    "Four seasons: build each look in light layers for summer and wool, cashmere and velvet for winter, so your colours carry through the whole year.",
  dry: "Warm and dry: breathable cotton, linen and light knits, plus a hydrating base, so your skin keeps its glow.",
};

export const STYLE_TIP: Record<NonNullable<Life["style"]>, string> = {
  casual:
    "For casual days: keep the same shapes in easy pieces (a knit instead of a blouse, clean trainers or flats), and let one colour from your palette do the talking.",
  work: "For work: the same colours in tailored pieces (a blazer, straight trousers, a shirt), and your statement colours as one accent, like a scarf or a bag.",
  modest:
    "For modest dressing: longer hemlines, higher necklines and longer sleeves in the same fabrics and colours. Your signature colours are lovely for a headscarf, right next to your face.",
  mixed: "For a mix of days: build a small core in your neutrals, then add signature pieces you can dress up or down.",
};

export const HEIGHT_TIP: Record<NonNullable<Life["height"]>, string> = {
  petite:
    "Petite: one colour from top to toe, a higher waist and hems at the knee or ankle make you look longer. Keep prints and details small.",
  average: "Average height: most proportions work. Mark your waist when you want shape.",
  tall: "Tall: you can carry longer coats, wide trousers, bold prints and two contrasting colours top and bottom.",
};

export const TEXTURE_NOTE: Record<HairTexture, string> = {
  straight: "Your hair is straight: a round-brush blow-dry or a few big rollers gives these styles their movement.",
  wavy: "Your hair is wavy: scrunch in a light cream and diffuse, and these styles keep their shape with less heat.",
  curly:
    "Your hair is curly: wear these with your curls rather than against them. Ask for a cut that's shaped dry, curl by curl, and diffuse instead of blow-drying straight.",
  coily:
    "Your hair is coily: these shapes translate beautifully into twist-outs, defined puffs and protective styles. Moisture first, and ask a stylist who specialises in coily hair.",
};

type Change = { kind: "styling" | "cut" | "length"; text: string };

/** Whether a hairstyle is just styling, needs a haircut, or needs more length than she has. */
export function hairChange(name: string, ask: string, length?: HairLength): Change {
  const n = `${name} ${ask}`.toLowerCase();
  const short = /\b(bob|lob|pixie|crop)\b/.test(n);
  const fringe = /fringe|bangs/.test(n);
  const needsLong = /long|ponytail|chignon|updo|bun|past the shoulders/.test(n) && !short;
  if (length && (length === "short" || length === "chin") && needsLong && !/^not a cut/i.test(ask))
    return { kind: "length", text: "Needs longer hair than you have now: one to grow into." };
  if (short) {
    if (length === "short" || length === "chin") return { kind: "styling", text: "Your length already works: just ask for the shape." };
    return { kind: "cut", text: "Needs a haircut: it takes your hair up to around the collarbone." };
  }
  if (fringe) return { kind: "cut", text: "Needs a haircut: a fringe." };
  if (/^not a cut/i.test(ask)) return { kind: "styling", text: "Just styling: no cut needed." };
  if (/layers/.test(n)) return { kind: "styling", text: "Mostly styling. Layers help it hold, but you keep your length." };
  return { kind: "styling", text: "Just styling: no cut needed." };
}

/** Hair colour advice when her natural base is dark. */
export function darkBaseAdvice(hairColour: string, warmSeason: boolean): string[] | undefined {
  if (!/black|dark|deep|espresso|chocolate|brunette/i.test(hairColour)) return undefined;
  return [
    "Your natural base is dark, so these shades are a lift of 2 to 3 levels. Ask for that, not more: it keeps your hair healthy and the colour believable.",
    "Placement beats all-over colour on dark hair: babylights or soft balayage around your face and through the ends, blended at the root so regrowth stays soft.",
    warmSeason
      ? "Dark hair turns orange when it's lightened. A little warmth suits you, but ask for a golden gloss so it reads honey, not brassy."
      : "Dark hair turns orange when it's lightened, which fights your cool colouring. Ask for a cool or neutral toner, and use a blue shampoo once a week.",
    "Want no bleach at all? A tinted gloss in one of these shades adds shine and a hint of colour in the light.",
  ];
}
