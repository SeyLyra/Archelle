import { z } from "zod";
import { previewAllowed } from "@/lib/preview";
import { CONTRAST_KEYS, EYE_SHAPE_KEYS } from "@/lib/report-features";
import { CONTRAST_MAKEUP } from "@/lib/contrast-makeup";
import { OpenRouterError, editImage, explainOpenRouterError } from "@/lib/openrouter";
import { logUsage } from "@/lib/usage";
import { OUTFITS } from "@/lib/outfits";

export const runtime = "nodejs";
export const maxDuration = 180;

/**
 * Image models on OpenRouter. Default: OpenAI GPT Image 2.6 Sunburst, the one that keeps faces and details
 * most consistent in edits. About 15–25 US cents per picture at high quality.
 * Other models must offer zero data retention (see lib/openrouter); OpenAI is the one exception.
 */
const MAKEUP_MODEL = process.env.GLAM_MODEL || "openai/gpt-image-2.6-sunburst";
const OUTFIT_MODEL = process.env.OUTFIT_MODEL || process.env.GLAM_MODEL || "openai/gpt-image-2.6-sunburst";

/** Microsoft MAI has no 4:5, so it gets the nearest portrait shape. */
const portrait = (model: string) => (model.startsWith("microsoft/") ? "3:4" : "4:5");

const Name = z.string().regex(/^[A-Za-z][A-Za-z' -]{0,39}$/);
const Hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);
const Shade = z.object({ name: Name, hex: Hex });

/** Free text from our own report data (hairstyle names and notes). */
const Text = z.string().max(240).regex(/^[A-Za-z0-9 ,.'’:;()&/+-]+$/);

const Photo = z.string().max(3_000_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/); // the try-on photo

const Glam = z.object({
  kind: z.literal("glam"),
  photo: Photo,
  look: Name,
  lips: Shade,
  liner: z.enum(["wing", "line", "smudge", "none"]),
  linerShade: Shade,
  /** 1 everyday, 2 day-to-night, 3 evening: how strong the makeup should be. */
  step: z.number().int().min(1).max(3).optional(),
  /** One shade per spot, from the look's face chart. */
  placement: z
    .object({ blush: Shade.optional(), contour: Shade.optional(), lid: Shade.optional(), crease: Shade.optional(), highlight: z.boolean() })
    .optional(),
  /** Older clients sent a plain list of shades. */
  shades: z.array(Shade).max(6).optional(),
  eyeShape: z.enum(EYE_SHAPE_KEYS).optional(),
  /** Her contrast: sets how soft or defined the whole look is. */
  contrast: z.enum(CONTRAST_KEYS).optional(),
  /** Under-eye extras that suit her. */
  underEye: z.object({ aegyoSal: z.boolean(), lowerLiner: z.boolean(), lowerLashes: z.boolean() }).optional(),
  /** Her photo check saw headphones, a hat or a hair accessory: say so first, so it really comes off. */
  accessories: z.boolean().optional(),
  /** Older clients sent a hairstyle; her own hair is now kept, so it is ignored. */
  hair: z.object({ name: Text, how: Text }).optional(),
});

const Outfit = z.object({
  kind: z.literal("outfit"),
  photo: Photo,
  archetype: z.string().refine((s) => Object.hasOwn(OUTFITS, s)),
  colours: z.array(Shade).min(1).max(6),
  metal: Name,
  /** True when the photo is her own waist-up photo, not the face close-up. */
  /** She added a head-to-toe photo for outfits, so the AI keeps her real body and shows the whole look. */
  fullBody: z.boolean().optional(),
  /** Her finished makeover photo: the outfit picture keeps this face, makeup and hair. */
  makeover: Photo.optional(),
  /** Her optional answers: modest dressing and a hot climate change the clothes. */
  climate: z.enum(["tropical", "four_seasons", "dry"]).optional(),
  style: z.enum(["casual", "work", "modest", "mixed"]).optional(),
});

const Body = z.discriminatedUnion("kind", [Glam, Outfit]);

const fakeMode = () => process.env.ARCHELLE_FAKE_SERVICES === "1" && !process.env.VERCEL;

// Image calls cost money: 10 per visitor per hour (a Signature report makes 4) until payment gates this route.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

const LINER: Record<z.infer<typeof Glam>["liner"], string> = {
  wing: "a defined winged eyeliner that follows the natural lift of her outer eye",
  line: "a clean eyeliner along the upper lash line, slightly thicker at the outer corner",
  smudge: "a softly smoked eyeliner along the upper lash line and the outer third of the lower lashes",
  none: "a fine eyeliner tightlining the upper lashes, so her eyes look defined but natural",
};

const SAME_FACE =
  "This is a real photo of a real person, and she must stay unmistakably herself. Do not change her bone structure or proportions in any way: the same face shape and width, forehead height, hairline and parting, cheekbones, jaw and chin, eye shape, size and spacing, nose, lip shape and size, natural skin tone (never lighter, whiter or a different undertone), freckles, moles, age and expression, and the same head angle and position in the frame. Do not slim or round her face, enlarge her eyes, reshape her nose or turn her into a model. Her forehead keeps exactly its height: the gap from her eyebrows to her hairline stays the same, so never lower the hairline, never add a fringe or bangs, and never let hair fall over her forehead. Someone who knows her must recognise her instantly.";

const STRENGTH = {
  1: "Look 1 of 3, natural: she looks like herself on her very best day. Sheer and fresh: a wash of colour on the lids, no visible wing, sheer lips. Clearly lighter than an evening look.",
  2: "Look 2 of 3, soft glam: visibly more defined than everyday makeup. Shadow you can clearly see on the lids and in the crease, a defined liner, fuller lashes, an obvious flush, a fully coloured lip.",
  3: "Look 3 of 3, full evening glam: clearly the strongest of her three looks, so anyone comparing them sees the difference at once. Deeper, smoked shadow, a crisp and clearly visible liner, obvious fluttery false lashes, sculpted cheeks and an opaque, fully defined lip. Still elegant and right for her, never theatrical.",
} as const;

const LASHES = {
  1: "curled lashes with two coats of lengthening mascara",
  2: "full, fluttery lashes: mascara plus a few individual lashes at the outer corners",
  3: "soft, wispy false lashes that suit her eye shape, fuller at the outer corners",
} as const;

function underEyePrompt(b: z.infer<typeof Glam>) {
  const u = b.underEye;
  if (!u) return "";
  const parts = [
    u.aegyoSal && "a soft light shimmer just under the lower lashes with a faint shadow below it, suggesting a gentle under-eye pouch (aegyo sal), subtle and natural",
    u.lowerLiner && `a soft smudged line of ${b.linerShade.name.toLowerCase()} under the outer third of the lower lashes`,
    u.lowerLashes && "a light coat of mascara on the lower lashes",
  ].filter(Boolean);
  return parts.length ? `Under the eyes: ${parts.join("; ")}.` : "";
}

function glamPrompt(b: z.infer<typeof Glam>) {
  const step = (b.step ?? 2) as 1 | 2 | 3;
  const p = b.placement;
  const where = [
    p?.lid && `${p.lid.name.toLowerCase()} eyeshadow on the lids`,
    p?.crease && `${p.crease.name.toLowerCase()} blended softly into the crease`,
    p?.blush && `${p.blush.name.toLowerCase()} blush on the cheeks, blended with no edges`,
    p?.contour && `a soft ${p.contour.name.toLowerCase()} contour under the cheekbones, blended invisibly`,
    p?.highlight && "a soft glow on the tops of the cheekbones",
    step >= 2 &&
      `nose sculpting: a ${step === 3 ? "defined" : "soft"} matte contour along both sides of the nose from the inner brows down the bridge, and a highlight down the centre of the bridge and on the tip, blended seamlessly so it only sculpts with light and shadow and never changes the real shape or size of her nose`,
  ].filter(Boolean);
  const oldList = !p && b.shades?.length ? `Use these shades on the eyes and cheeks: ${b.shades.map((x) => x.name).join(", ")}.` : "";
  return [
    "Give this woman a professional makeup look, as a top makeup artist would for a beauty shoot, then show the finished result in this same photo. Only her makeup changes; her hair stays her own.",
    b.accessories
      ? "First, before anything else: she is wearing headphones, a headset, earbuds, a hat or a hair accessory in this photo. Remove it completely, including any headband, ear cups and cable, and show her own hair, ears and the background where it was, as if she never wore it. The finished photo must not show it at all."
      : "If she wears headphones, earbuds, a headset, a hat, a cap or a hair clip, remove it completely, including any headband, ear cups and cable, and show her own hair and ears where it was.",
    SAME_FACE,
    STRENGTH[step],
    b.contrast ? CONTRAST_MAKEUP[b.contrast].prompt : "",
    "Skin: prep and a light foundation exactly matched to her own skin tone, with concealer under the eyes and over any redness or dark spots. Even, bright, healthy and luminous, never dull, grey or flat; real skin, not plastic or airbrushed.",
    "Brows: groomed, brushed up and softly filled in a shade that matches her hair, keeping her natural brow shape.",
    `Eyes: ${LINER[b.liner]} in ${b.linerShade.name.toLowerCase()}, and ${LASHES[step]}.`,
    underEyePrompt(b),
    where.length ? `Colour: ${where.join("; ")}.` : oldList,
    `Lips: ${b.lips.name.toLowerCase()}, neatly defined along her natural lip line, satin finish.`,
    "Hair: keep her own hairstyle exactly: the same length, cut, texture (straight stays straight, curls stay curls), volume, parting and the way it falls. Do not restyle it, curl it, wave it, put it up or cut it. Only tidy it, as a stylist would before a shoot: smooth frizz and flyaways and add a little shine. Stray strands that cross her eyes, nose, mouth or the middle of her face are tucked behind, but the hair that frames the sides of her face stays where it is, so her face looks exactly as wide as before.",
    "Where headphones, a hat or a clip came off, her hair continues naturally with the same length and texture. Keep glasses if she wears them.",
    "Keep her pose, clothing, framing and the photo's own lighting and shadows on her face; the background stays the same (just without any headphones or hat).",
    "Avoid: lighter or whiter skin, harsh contour stripes, round blush circles, glitter, costume-like or clown-like colour.",
    "Photorealistic, high resolution, sharp focus on the eyes.",
  ]
    .filter(Boolean)
    .join(" ");
}

function outfitPrompt(b: z.infer<typeof Outfit>) {
  const guide = OUTFITS[b.archetype];
  const colours = b.colours.map((c) => `${c.name} (${c.hex})`).join(", ");
  return [
    b.fullBody
      ? "Edit this full-length photo: change only her clothes, shoes and jewellery, as a head-to-toe fashion editorial photo of this exact woman. Keep her body shape, height, proportions and pose exactly as they are, and show the whole outfit from head to toe."
      : "Edit this photo into a fashion editorial portrait of this exact woman, framed from the waist up, as if the camera stepped back.",
    SAME_FACE,
    b.makeover
      ? "The second image is her after her makeover: give her exactly that face, makeup and hairstyle."
      : "Keep her hair and her makeup as they are.",
    `Dress her in exactly this outfit from her style guide, piece by piece: ${guide.photo.map((i) => guide.pieces[i]).join("; ").toLowerCase()}. ${
      b.fullBody ? "Show every piece, shoes included." : "Show the pieces that are in the frame; leave out shoes and anything below it."
    } Shapes: ${guide.silhouettes.join(", ").toLowerCase()}; neckline: ${guide.necklines[0].toLowerCase()}; fabrics: ${guide.fabrics.join(", ").toLowerCase()}. Do not swap in different garments.`,
    b.style === "modest"
      ? "She dresses modestly: long sleeves, a high neckline, a long hemline and loose drape, with no bare shoulders, chest or legs, while keeping the same pieces, colours and fabrics. If she wears a head covering, keep it."
      : "",
    b.climate === "tropical" ? "She lives somewhere hot and humid: make every fabric light and breathable (silk crepe, linen, cotton voile), with no heavy layers or fur." : "",
    `Use colours from her palette: ${colours}. Jewellery: ${guide.jewellery.toLowerCase()} In ${b.metal.toLowerCase()}.`,
    "Leave off any headphones, earbuds, hats or caps. Real, wearable clothes in natural fabrics that drape and fit like real garments, styled like a quiet-luxury fashion brand lookbook: simple, refined, not a costume. Tasteful and fully clothed. Soft, flattering natural light, a plain warm neutral background, photorealistic, real skin texture, high resolution, sharp focus on her face.",
  ]
    .filter(Boolean)
    .join(" ");
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!previewAllowed(request)) return fail(403, "invite_only");
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  // The visitor limit only applies on the live site, not while you test on your own computer.
  if (process.env.VERCEL && tooMany(ip)) return fail(429, "busy");

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await request.json());
  } catch {
    return fail(400, "bad_request");
  }

  if (fakeMode()) {
    await new Promise((r) => setTimeout(r, 1500));
    return Response.json({ ok: true, image: body.photo });
  }

  try {
    const prompt = body.kind === "glam" ? glamPrompt(body) : outfitPrompt(body);
    const model = body.kind === "glam" ? MAKEUP_MODEL : OUTFIT_MODEL;
    const aspectRatio = body.kind === "outfit" && body.fullBody ? "2:3" : portrait(model);
    const extra = body.kind === "outfit" && body.makeover ? [body.makeover] : [];
    const image = await editImage({ model, prompt, photoDataUrl: body.photo, references: extra, aspectRatio });
    logUsage(body.kind);
    if (!image) return fail(422, "no_image");
    return Response.json({ ok: true, image });
  } catch (error) {
    if (error instanceof OpenRouterError) {
      const detail = explainOpenRouterError(error);
      console.error(`AI picture failed. ${detail}`);
      // On your own computer, show the reason on the page too (never on the live site).
      const local = process.env.VERCEL ? {} : { detail };
      if (error.status === 401 || error.status === 402 || error.status === 403) return Response.json({ error: "not_configured", ...local }, { status: 503 });
      if (error.status === 429 || error.status >= 500) return Response.json({ error: "busy", ...local }, { status: 503 });
      return Response.json({ error: "failed", ...local }, { status: 502 });
    }
    console.error("Glam failed", error);
    return fail(500, "failed");
  }
}
