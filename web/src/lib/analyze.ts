// Photo analysis with Claude's vision. Reads undertone, colour season and face shape
// from 1–3 selfies plus three quick answers, and checks whether the photos are usable.

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { chatJson, hasOpenRouter } from "./openrouter";
import { BROW_KEYS, CONTRAST_KEYS, EYE_SHAPE_KEYS, LIP_KEYS } from "./report-features";
import { FACE_SHAPE_KEYS, SEASON_KEYS, UNDERTONE_KEYS } from "./report-library";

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
  face_box: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }),
});
export type AnalysisResult = z.infer<typeof Result>;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "photo_ok", "issues", "undertone", "season", "face_shape", "confidence", "signs",
    "eye_shape", "eye_colour", "lips", "brows", "contrast", "hair_colour", "personal_note", "face_box",
  ],
  properties: {
    photo_ok: { type: "boolean" },
    issues: { type: "array", items: { type: "string", enum: [...PHOTO_ISSUES] } },
    undertone: { type: "string", enum: [...UNDERTONE_KEYS] },
    season: { type: "string", enum: [...SEASON_KEYS] },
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
- undertone: warm, cool, neutral or olive
- season: one of the 12 colour seasons. It must agree with the undertone: warm -> warm-leaning seasons (springs, soft/warm/deep autumn); cool -> cool-leaning seasons (summers, winters); neutral or olive -> whichever soft, deep or bright season fits best.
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
- personal_note: 2 to 3 warm sentences (under 320 characters) in second person about how her colouring and features work together and what to play up, e.g. "Your warm hazel eyes pick up the gold in your skin, so bronze shadow will make them glow." Only colour and makeup observations.
- face_box: where her face (forehead to chin, ear to ear) sits in the FIRST photo, as fractions of the image width and height from the top-left corner: x, y, w, h between 0 and 1.

Photo check:
- Set photo_ok to false and list issues when the photos cannot give a reliable read: too_dark, coloured_light (strong warm/coloured indoor light), heavy_makeup, filter, face_not_visible, blurry.
- Use not_suitable (and photo_ok false) if there is no real human face, more than one person, the person appears to be under 18, or the image looks like a professional photo of a public figure.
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

let client: Anthropic | null = null;

function answersText(answers: QuickAnswers) {
  return `Her answers:\n- ${ANSWER_TEXT[answers.jewellery]}\n- ${ANSWER_TEXT[answers.sun]}\n- ${ANSWER_TEXT[answers.veins]}`;
}

/** Reads the photos with Claude: through OpenRouter when OPENROUTER_API_KEY is set, otherwise the Anthropic API. */
export async function analysePhotos(photos: string[], answers: QuickAnswers): Promise<AnalysisResult> {
  if (hasOpenRouter()) {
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
    return Result.parse(JSON.parse(text));
  }

  client ??= new Anthropic();
  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: [
          ...photos.map((data) => ({
            type: "image" as const,
            source: { type: "base64" as const, media_type: "image/jpeg" as const, data },
          })),
          { type: "text", text: answersText(answers) },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal") throw new AnalysisRefused("The analysis was declined");
  const text = response.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") throw new Error("No analysis returned");
  return Result.parse(JSON.parse(text.text));
}

export function fakeAnalysis(): AnalysisResult {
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
    personal_note:
      "Your grey-blue eyes and ash hair share the same cool softness, so dusty rose and mauve make your whole face look rested and clear.",
    face_box: { x: 0.25, y: 0.15, w: 0.5, h: 0.55 },
  };
}
