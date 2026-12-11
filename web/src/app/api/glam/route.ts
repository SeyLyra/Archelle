import { z } from "zod";
import { previewAllowed } from "@/lib/preview";
import { EYE_SHAPE_KEYS } from "@/lib/report-features";
import { OpenRouterError, editImage } from "@/lib/openrouter";
import { OUTFITS } from "@/lib/outfits";

export const runtime = "nodejs";
export const maxDuration = 120;

/** Gemini image model on OpenRouter. About 4–7 US cents per picture. */
const MODEL = process.env.GLAM_MODEL || "google/gemini-3.1-flash-image";

const Name = z.string().regex(/^[A-Za-z][A-Za-z' -]{0,39}$/);
const Hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);
const Shade = z.object({ name: Name, hex: Hex });

const Photo = z.string().max(3_000_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/); // the try-on photo

const Glam = z.object({
  kind: z.literal("glam"),
  photo: Photo,
  look: Name,
  lips: Shade,
  liner: z.enum(["wing", "line", "smudge", "none"]),
  linerShade: Shade,
  shades: z.array(Shade).max(6),
  eyeShape: z.enum(EYE_SHAPE_KEYS).optional(),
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
});

const Body = z.discriminatedUnion("kind", [Glam, Outfit]);

const fakeMode = () => process.env.ARCHELLE_FAKE_SERVICES === "1" && !process.env.VERCEL;

// Image calls cost money: 6 per visitor per hour until payment gates this route.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6;
}

const LINER: Record<z.infer<typeof Glam>["liner"], string> = {
  wing: "a soft, fine winged eyeliner that follows the natural lift of her outer eye",
  line: "a thin, close-to-the-lashes eyeliner with no wing",
  smudge: "a softly smudged eyeliner along the upper lash line and the outer third of the lower lashes",
  none: "no eyeliner, only mascara",
};

function glamPrompt(b: z.infer<typeof Glam>) {
  const shades = b.shades.map((s) => `${s.name} (${s.hex})`).join(", ");
  return [
    "Edit this photo: apply professional, polished makeup to this exact woman, as a beauty editorial retouch.",
    "Keep her identity exactly the same: the same face shape, eye shape, nose, lips shape, skin tone, freckles and moles, hair, expression, pose, clothing, lighting and background. Do not slim, reshape, age, de-age or change her ethnicity. Keep real skin texture; no plastic smoothing.",
    `The look is "${b.look}".`,
    `Lips: ${b.lips.name} (${b.lips.hex}), neatly defined, satin finish.`,
    `Eyes: ${LINER[b.liner]} in ${b.linerShade.name} (${b.linerShade.hex}), with defined lashes and groomed brows.`,
    shades ? `Use these shades for eyeshadow, blush and contour, softly blended: ${shades}.` : "",
    "Even, luminous skin with a natural finish, soft highlight on the top of the cheekbones.",
    "Photorealistic, high resolution, sharp focus on the eyes, same framing as the original.",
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
    "Keep her identity exactly the same: the same face, features, skin tone, hair, expression and makeup. Do not slim, reshape, age, de-age or change her ethnicity.",
    `Dress her in ${guide.photoOutfit}.`,
    `Use colours from her palette: ${colours}. Jewellery in ${b.metal.toLowerCase()}.`,
    "Tasteful and fully clothed. Soft, flattering studio light, a plain warm neutral background, photorealistic, high resolution, sharp focus on her face.",
  ].join(" ");
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!previewAllowed(request)) return fail(403, "invite_only");
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (tooMany(ip)) return fail(429, "busy");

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
    const image = await editImage({ model: MODEL, prompt, photoDataUrl: body.photo, aspectRatio: body.kind === "outfit" && body.fullBody ? "2:3" : "4:5" });
    if (!image) return fail(422, "no_image");
    return Response.json({ ok: true, image });
  } catch (error) {
    if (error instanceof OpenRouterError) {
      console.error("Glam OpenRouter error", error.status, error.message);
      if (error.status === 401 || error.status === 402 || error.status === 403) return fail(503, "not_configured");
      if (error.status === 429 || error.status >= 500) return fail(503, "busy");
      return fail(502, "failed");
    }
    console.error("Glam failed", error);
    return fail(500, "failed");
  }
}
