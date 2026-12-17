// Photo analysis with Claude's vision. Reads undertone, colour season and face shape
// from 1–3 selfies plus three quick answers, and checks whether the photos are usable.

import { z } from "zod";
import { chatJson } from "./openrouter";
import {
  BROW_KEYS,
  CHEEKBONE_KEYS,
  CONTRAST_KEYS,
  EYE_SHAPE_KEYS,
  HAIR_LENGTH_KEYS,
  HAIR_TEXTURE_KEYS,
  JAW_KEYS,
  LIP_KEYS,
  NOSE_KEYS,
  PROPORTION_KEYS,
  SKIN_DEPTH_KEYS,
  SPACING_KEYS,
  STANDOUT_KEYS,
} from "./report-features";
import { FACE_SHAPE_KEYS, SEASON_KEYS, UNDERTONE_KEYS, type SeasonKey } from "./report-library";

export const PHOTO_ISSUES = [
  "too_dark",
  "coloured_light",
  "heavy_makeup",
  "filter",
  "face_not_visible",
  "blurry",
  "not_suitable",
] as const;
export type PhotoIssue = (typeof PHOTO_ISSUES)[number];

/** Smaller things in a usable photo that can still colour the result or show in every makeover. */
export const PHOTO_CAUTIONS = ["accessories", "hair_over_face", "strong_top", "harsh_shadows", "glasses"] as const;
export type PhotoCaution = (typeof PHOTO_CAUTIONS)[number];

export const QuickAnswers = z.object({
  jewellery: z.enum(["gold", "silver", "both"]),
  sun: z.enum(["tan", "burn_then_tan", "burn"]),
  veins: z.enum(["green", "blue", "mixed", "unsure"]),
});
export type QuickAnswers = z.infer<typeof QuickAnswers>;

const Result = z.object({
  photo_ok: z.boolean(),
  issues: z.array(z.enum(PHOTO_ISSUES)),
  undertone: z.enum(UNDERTONE_KEYS),
  season: z.enum(SEASON_KEYS),
  face_shape: z.enum(FACE_SHAPE_KEYS),
  confidence: z.enum(["low", "medium", "high"]),
  signs: z.array(z.string()),
  eye_shape: z.enum(EYE_SHAPE_KEYS),
  eye_colour: z.string(),
  lips: z.enum(LIP_KEYS),
  brows: z.enum(BROW_KEYS),
  contrast: z.enum(CONTRAST_KEYS),
  hair_colour: z.string(),
  personal_note: z.string(),
  cautions: z.array(z.enum(PHOTO_CAUTIONS)),
  proportions: z.enum(PROPORTION_KEYS),
  eye_spacing: z.enum(SPACING_KEYS),
  skin_depth: z.enum(SKIN_DEPTH_KEYS),
  hair_length: z.enum(HAIR_LENGTH_KEYS),
  hair_texture: z.enum(HAIR_TEXTURE_KEYS),
  under_eye: z.object({ aegyo_sal: z.boolean(), lower_liner: z.boolean(), lower_lashes: z.boolean() }),
  cheekbones: z.enum(CHEEKBONE_KEYS),
  jawline: z.enum(JAW_KEYS),
  nose: z.enum(NOSE_KEYS),
  standouts: z.array(z.enum(STANDOUT_KEYS)),
  face_box: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }),
});
export type AnalysisResult = z.infer<typeof Result>;

// What the AI is asked for: plain measurements, not the season itself. Picking one of 12 seasons in one
// guess flips between neighbours from photo to photo; these few readings are steadier, and a fixed rule
// (pickSeason) turns them, with her three answers, into the same season every time.
const WARMTH = ["cool", "cool-neutral", "neutral", "warm-neutral", "warm"] as const;
const DEPTH = ["light", "light-medium", "medium", "medium-deep", "deep"] as const;
const CLARITY = ["soft", "medium", "bright"] as const;
const Raw = Result.omit({ season: true }).extend({
  warmth: z.enum(WARMTH),
  depth: z.enum(DEPTH),
  clarity: z.enum(CLARITY),
});
type Raw = z.infer<typeof Raw>;

/**
 * Her undertone and colour season, from the AI's readings and her answers, by a fixed rule.
 * Warmth: what the photo shows (counted 1.5×) plus each answer (gold, tans, green veins +1; silver, burns, blue veins −1).
 * Then the season follows her strongest trait: depth (light/deep), clarity (soft/bright) or warmth.
 */
export function pickSeason(raw: Pick<Raw, "warmth" | "depth" | "clarity" | "contrast" | "undertone">, answers: QuickAnswers) {
  const seen = WARMTH.indexOf(raw.warmth) - 2;
  const said =
    (answers.jewellery === "gold" ? 1 : answers.jewellery === "silver" ? -1 : 0) +
    (answers.sun === "tan" ? 1 : answers.sun === "burn" ? -1 : 0) +
    (answers.veins === "green" ? 1 : answers.veins === "blue" ? -1 : 0);
  const warm = seen * 1.5 + said;
  const temp = warm >= 1.5 ? "warm" : warm <= -1.5 ? "cool" : "neutral";
  const undertone: (typeof UNDERTONE_KEYS)[number] = raw.undertone === "olive" && warm > -1.5 ? "olive" : temp;

  const depth = DEPTH.indexOf(raw.depth) - 2; // −2 light … +2 deep
  const chroma = CLARITY.indexOf(raw.clarity) - 1 + (raw.contrast === "high" ? 0.5 : raw.contrast === "low" ? -0.5 : 0);
  // Exactly neutral: dark or vivid colouring sits with the cool seasons (winter), softer and lighter with the warm.
  const warmSide = warm !== 0 ? warm > 0 : seen !== 0 ? seen > 0 : depth + chroma <= 0;
  const strength = { depth: Math.abs(depth), clarity: Math.min(2, Math.abs(chroma) * 1.5), warmth: Math.abs(warm) / 3 };

  let season: SeasonKey;
  if (Math.max(strength.depth, strength.clarity, strength.warmth) < 1) {
    season = warmSide ? "soft-autumn" : "soft-summer"; // nothing stands out: soft and blended
  } else if (strength.depth >= strength.clarity && strength.depth >= strength.warmth) {
    season = depth < 0 ? (warmSide ? "light-spring" : "light-summer") : warmSide ? "deep-autumn" : "deep-winter";
  } else if (strength.clarity >= strength.warmth) {
    season = chroma < 0 ? (warmSide ? "soft-autumn" : "soft-summer") : warmSide ? "bright-spring" : "bright-winter";
  } else if (warm > 0) {
    season = depth < 0 || chroma > 0 ? "warm-spring" : "warm-autumn";
  } else {
    season = depth > 0 || chroma > 0 ? "cool-winter" : "cool-summer";
  }
  return { undertone, season };
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "photo_ok", "issues", "undertone", "warmth", "depth", "clarity", "face_shape", "confidence", "signs",
    "eye_shape", "eye_colour", "lips", "brows", "contrast", "hair_colour", "personal_note", "face_box",
    "cautions", "proportions", "eye_spacing", "skin_depth", "hair_length", "hair_texture", "under_eye",
    "cheekbones", "jawline", "nose", "standouts",
  ],
  properties: {
    photo_ok: { type: "boolean" },
    issues: { type: "array", items: { type: "string", enum: [...PHOTO_ISSUES] } },
    undertone: { type: "string", enum: [...UNDERTONE_KEYS] },
    warmth: { type: "string", enum: [...WARMTH] },
    depth: { type: "string", enum: [...DEPTH] },
    clarity: { type: "string", enum: [...CLARITY] },
    face_shape: { type: "string", enum: [...FACE_SHAPE_KEYS] },
    confidence: { type: "string", enum: ["low", "medium", "high"] },
    signs: { type: "array", items: { type: "string" } },
    eye_shape: { type: "string", enum: [...EYE_SHAPE_KEYS] },
    eye_colour: { type: "string" },
    lips: { type: "string", enum: [...LIP_KEYS] },
    brows: { type: "string", enum: [...BROW_KEYS] },
    contrast: { type: "string", enum: [...CONTRAST_KEYS] },
    hair_colour: { type: "string" },
    personal_note: { type: "string" },
    cautions: { type: "array", items: { type: "string", enum: [...PHOTO_CAUTIONS] } },
    proportions: { type: "string", enum: [...PROPORTION_KEYS] },
    eye_spacing: { type: "string", enum: [...SPACING_KEYS] },
    skin_depth: { type: "string", enum: [...SKIN_DEPTH_KEYS] },
    hair_length: { type: "string", enum: [...HAIR_LENGTH_KEYS] },
    hair_texture: { type: "string", enum: [...HAIR_TEXTURE_KEYS] },
    cheekbones: { type: "string", enum: [...CHEEKBONE_KEYS] },
    jawline: { type: "string", enum: [...JAW_KEYS] },
    nose: { type: "string", enum: [...NOSE_KEYS] },
    standouts: { type: "array", items: { type: "string", enum: [...STANDOUT_KEYS] } },
    under_eye: {
      type: "object",
      additionalProperties: false,
      required: ["aegyo_sal", "lower_liner", "lower_lashes"],
      properties: { aegyo_sal: { type: "boolean" }, lower_liner: { type: "boolean" }, lower_lashes: { type: "boolean" } },
    },
    face_box: {
      type: "object",
      additionalProperties: false,
      required: ["x", "y", "w", "h"],
      properties: { x: { type: "number" }, y: { type: "number" }, w: { type: "number" }, h: { type: "number" } },
    },
  },
};

const SYSTEM = `You are the colour and style analyst behind Archelle, a beauty archetype service.
You receive 1 to 3 selfies of one adult customer plus three answers she gave. Estimate:
- undertone: warm, cool, neutral or olive (olive: a greenish or grey-green cast to the skin)
- warmth: how warm her skin looks in the photo alone: cool, cool-neutral, neutral, warm-neutral or warm (golden/peachy = warm, pink/rosy/blue-red = cool)
- depth: how light or deep her overall colouring is, hair, eyes and skin together: light, light-medium, medium, medium-deep or deep
- clarity: soft (muted, blended, slightly greyed colouring), medium, or bright (clear, vivid, sparkling colouring with crisp eyes)
Judge each one on its own, from what you see; her season is worked out from these afterwards.
- face_shape: oval, round, square, heart, oblong or diamond, from the outline of the face and jaw.

How to read the photos:
- Judge skin, hair and eye colour together, and their contrast. Account for the lighting you see.
- Use her answers as supporting evidence: gold jewellery suiting her, tanning easily and greenish veins point warm; silver, burning and bluish veins point cool; mixed answers point neutral.
- signs: exactly 3 short, kind sentences in second person (under 100 characters each) naming the cues you used, e.g. "In daylight, your skin reads golden rather than pink". Mention an answer as "You said ...". Never comment on attractiveness, weight, age, ethnicity or identity.

Her features (for makeup advice):
- eye_shape: almond, round, hooded, monolid, downturned or upturned (the dominant trait).
- eye_colour and hair_colour: 2 to 4 plain words each, e.g. "warm hazel", "soft dark brown".
- lips: full, balanced, thin_upper (lower lip clearly fuller) or thin.
- brows: straight, soft_arch, high_arch or rounded (natural shape).
- contrast: low, medium or high, comparing the depth of her hair, eyes and skin.
- personal_note: 2 to 3 warm sentences (under 320 characters) in second person about how her colouring and features work together and what to play up, e.g. "Your warm hazel eyes pick up the gold in your skin, so bronze shadow will make them glow." Only colour and makeup observations. Speak of colour families ("warm reds", "soft corals"), never a named or hyphenated shade like "brick-rose": the report names the exact shades elsewhere, and they must match.
- proportions: forehead_wider, balanced or jaw_wider (forehead width compared with jaw width).
- eye_spacing: close, balanced or wide (the gap between her eyes compared with one eye's width).
- skin_depth: fair, light, light-medium, medium, medium-tan, tan or deep (skin alone, allowing for the light).
- hair_length: short (above the chin), chin, shoulder or long (below the shoulders); hair_texture: straight, wavy, curly or coily, as it looks here.
- under_eye: for each extra, true only if it would clearly flatter her own eyes and under-eye area, judged from the photo:
  - aegyo_sal: a soft light shimmer just under the lower lashes to suggest a little "smile pouch". Suits eyes with a natural slight fullness under the lower lashes and smooth under-eyes; false for deep hollows, puffiness or noticeable lines, which it would draw attention to.
  - lower_liner: a soft smudged line under the outer third. Suits larger, wide-set or almond eyes; false for small, close-set or very hooded eyes, which it would close in.
  - lower_lashes: mascara on the lower lashes. Suits visible lower lashes and eyes with space below them; false when lower lashes are very sparse or dark circles are pronounced.
- cheekbones: prominent (high, clearly defined, catching the light), high (sitting high but softly cushioned), soft (full, rounded cheeks where the apples lead) or wide (the widest part of her face).
- jawline: soft (gently rounded), defined (a clear line with gentle corners), angular (strong, clear corners) or tapered (narrowing to a slimmer chin).
- nose: the closest neutral description, for makeup tips only: straight (an even, straight bridge), soft (a gently rounded tip), defined (a clear, prominent bridge), petite (small and delicate) or full (a soft, fuller shape). Never treat it as a flaw.
- standouts: the 1 or 2 features that stand out most and most deserve playing up, from eyes, cheekbones, lips, brows, jawline or skin. Always kind: what is lovely, never what is lacking.
- face_box: where her face (forehead to chin, ear to ear) sits in the FIRST photo, as fractions of the image width and height from the top-left corner: x, y, w, h between 0 and 1.

Photo check:
- Set photo_ok to false and list issues when the photos cannot give a reliable read: too_dark, coloured_light (strong warm/coloured indoor light), heavy_makeup, filter, face_not_visible, blurry.
- Use not_suitable (and photo_ok false) if there is no real human face, more than one person, the person appears to be under 18, or the image looks like a professional photo of a public figure.
- cautions (for a usable photo, list any that apply, otherwise an empty list): accessories (headphones, earbuds, a hat, cap or large hair clip), hair_over_face (hair falling across the forehead, eyes or cheeks), strong_top (a strongly coloured or busy top near the face that may reflect colour onto it), harsh_shadows (strong shadows across part of the face), glasses.
- If photo_ok is false, still fill the other fields with your best guess; they will not be used.
Never identify who the person is.`;

const ANSWER_TEXT: Record<string, string> = {
  gold: "Gold jewellery suits me best",
  silver: "Silver jewellery suits me best",
  both: "Gold and silver both suit me",
  tan: "I tan easily and rarely burn",
  burn_then_tan: "I burn first, then tan",
  burn: "I burn easily and rarely tan",
  green: "My wrist veins look greenish",
  blue: "My wrist veins look blue or purple",
  mixed: "My wrist veins look like a mix",
  unsure: "I can't tell my vein colour",
};

export class AnalysisRefused extends Error {}

function answersText(answers: QuickAnswers) {
  return `Her answers:\n- ${ANSWER_TEXT[answers.jewellery]}\n- ${ANSWER_TEXT[answers.sun]}\n- ${ANSWER_TEXT[answers.veins]}`;
}

/** Reads the photos with Claude, through OpenRouter (the only key Archelle needs). */
export async function analysePhotos(photos: string[], answers: QuickAnswers): Promise<AnalysisResult> {
  const { text, refused } = await chatJson({
    model: "anthropic/claude-opus-5.5",
    system: SYSTEM,
    photos,
    text: answersText(answers),
    schema: SCHEMA,
    effort: "medium",
  });
  if (refused) throw new AnalysisRefused("The analysis was declined");
  if (!text) throw new Error("No analysis returned");
  const raw = Raw.parse(JSON.parse(text));
  const { warmth: _w, depth: _d, clarity: _c, ...rest } = raw;
  return { ...rest, ...pickSeason(raw, answers) };
}

export function fakeAnalysis(cautions?: string): AnalysisResult {
  return {
    photo_ok: true,
    issues: [],
    undertone: "cool",
    season: "cool-summer",
    face_shape: "oval",
    confidence: "medium",
    signs: [
      "In daylight, your skin reads rosy rather than golden",
      "You said silver jewellery suits you best",
      "Your hair and eyes are softly contrasted with your skin",
    ],
    eye_shape: "almond",
    eye_colour: "soft grey-blue",
    lips: "balanced",
    brows: "soft_arch",
    contrast: "medium",
    hair_colour: "ash light brown",
    cautions: (cautions?.split(",") ?? []).filter((c): c is PhotoCaution => (PHOTO_CAUTIONS as readonly string[]).includes(c)),
    proportions: "balanced",
    eye_spacing: "balanced",
    skin_depth: "light",
    hair_length: "shoulder",
    hair_texture: "straight",
    under_eye: { aegyo_sal: true, lower_liner: false, lower_lashes: true },
    cheekbones: "high",
    jawline: "soft",
    nose: "straight",
    standouts: ["eyes", "cheekbones"],
    personal_note:
      "Your grey-blue eyes and ash hair share the same cool softness, so dusty rose and mauve make your whole face look rested and clear.",
    face_box: { x: 0.25, y: 0.15, w: 0.5, h: 0.55 },
  };
}
