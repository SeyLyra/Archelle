// Contrast: how different her hair, eyes and skin are in depth. It sets how strong her makeup should be.
// Used by the report (the contrast card, one tuned step per look) and by the AI makeover pictures.
import type { Contrast } from "./report-features";

export type ContrastMakeup = {
  /** 0 low, 1 medium, 2 high: the marker on the scale. */
  level: 0 | 1 | 2;
  /** One line: what it means for her makeup. */
  meaning: string;
  rules: { area: string; how: string }[];
  avoid: string;
  /** One extra step per look (everyday, day to night, evening), placed before the lips. */
  steps: [string, string, string];
  /** For the makeover picture. */
  prompt: string;
};

export const CONTRAST_MAKEUP: Record<Contrast, ContrastMakeup> = {
  low: {
    level: 0,
    meaning: "Soft, blended makeup in shades close to your own depth looks best. Strong lines and very dark colour can wear you, instead of you wearing them.",
    rules: [
      { area: "Eyes", how: "One or two soft shades, blended until there are no edges." },
      { area: "Liner", how: "Brown or soft grey, smudged. Skip hard black lines." },
      { area: "Lips", how: "Sheer or satin, at most two shades deeper than your own lips." },
      { area: "Brows", how: "Soft and feathery, never darker than your hair." },
      { area: "Cheeks", how: "A sheer wash of colour, blended high." },
    ],
    avoid: "Harsh black liner, very dark or very bright opaque lips, and sharp contour lines.",
    steps: [
      "Keep everything sheer: tap colour on with your fingers so no edges show. Soft suits your low contrast.",
      "Soften the liner with a smudge brush so it reads as a shadow, not a line.",
      "Even for evening, smoke and blend rather than sharpen: deepen the crease a little, but keep every edge diffused.",
    ],
    prompt:
      "Her colouring is low contrast (her hair, eyes and skin are close in depth), so keep the makeup soft and tone-on-tone at every step: shades stay close to her own depth, every edge is diffused, the liner is softly smudged rather than a hard line, the lips are no darker than about two shades deeper than her natural lips, and the brows are never darker than her hair. Even the evening look stays blended and glowing, never graphic or harsh.",
  },
  medium: {
    level: 1,
    meaning: "You suit clear but balanced definition. Let one feature lead (eyes or lips) and keep the rest soft.",
    rules: [
      { area: "Eyes", how: "A defined crease and lid, blended softly at the edges." },
      { area: "Liner", how: "Dark brown or soft black, kept fine." },
      { area: "Lips", how: "Satin, one or two steps deeper than your own lips. Go bolder when your eyes are soft." },
      { area: "Brows", how: "Defined but soft, matched to your hair." },
      { area: "Cheeks", how: "A clear flush, blended with no edges." },
    ],
    avoid: "A strong eye and a strong lip at the same time, unless it's a big night.",
    steps: [
      "Pick your one feature for today, eyes or lips, and keep the other soft. Balance suits your medium contrast.",
      "Define the lash line a little more for evening, and keep the lip soft unless you switch to your bold shade.",
      "Go deeper on the eyes or the lips, not both at full strength: one lead keeps the look balanced.",
    ],
    prompt:
      "Her colouring is medium contrast, so give the makeup balanced definition: a clearly defined eye or lip as the lead, with everything else kept soft and blended.",
  },
  high: {
    level: 2,
    meaning: "Your colouring carries strong definition. Crisp lines and clear, saturated colour look natural on you; very sheer makeup can look washed out.",
    rules: [
      { area: "Eyes", how: "Deeper shades with a crisp, clean shape." },
      { area: "Liner", how: "Black or near-black is yours. A sharp line or wing suits you." },
      { area: "Lips", how: "Clear, saturated and opaque. Your bold shade is an everyday option." },
      { area: "Brows", how: "Well defined, with a clean, crisp shape." },
      { area: "Cheeks", how: "Clear colour, blended but visible." },
    ],
    avoid: "Very sheer, beige-on-beige looks and muddy shades: they make you look tired next to your strong colouring.",
    steps: [
      "Even for everyday, define your lash line and brows clearly: a little crispness stops you looking washed out, as high contrast can.",
      "Sharpen the liner into a clean line or small flick, and choose a clear, saturated lip.",
      "Go for it: a crisp wing, deep eyes and an opaque bold lip all suit your high contrast.",
    ],
    prompt:
      "Her colouring is high contrast (her hair or eyes are clearly deeper than her skin), so the makeup needs clear definition to match: a crisp lash line, well-defined brows and a clear, saturated lip. Even the natural look keeps a defined lash line and brows so she never looks washed out; the evening look is crisp and graphic.",
  },
};
