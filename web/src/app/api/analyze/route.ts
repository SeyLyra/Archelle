import { z } from "zod";
import { previewAllowed } from "@/lib/preview";
import { logUsage } from "@/lib/usage";
import { clientIp, fakeMode, isLive, overDailyBudget, rateLimiter } from "@/lib/guard";
import { OpenRouterError, explainOpenRouterError } from "@/lib/openrouter";
import { AnalysisRefused, QuickAnswers, analysePhotos, fakeAnalysis } from "@/lib/analyze";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_PHOTO_CHARS = 2_000_000; // ~1.5 MB JPEG as base64; the browser sends ~1280px images
const Body = z.object({
  photos: z.array(z.string().min(1000).max(MAX_PHOTO_CHARS).regex(/^[A-Za-z0-9+/=]+$/)).min(1).max(3),
  answers: QuickAnswers,
});

// A visitor can make 6 analyses an hour; the whole site has a daily budget too (see guard.ts).
const tooMany = rateLimiter(6, 3_600_000);

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!previewAllowed(request)) return fail(403, "invite_only");
  if (tooMany(clientIp(request))) return fail(429, "busy");

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await request.json());
  } catch {
    return fail(400, "bad_request");
  }

  try {
    if (!fakeMode()) {
      if (await overDailyBudget("analysis")) return fail(503, "busy");
      await logUsage("analysis");
    }
    const result = fakeMode() ? fakeAnalysis(process.env.ARCHELLE_FAKE_CAUTIONS) : await analysePhotos(body.photos, body.answers);
    if (!result.photo_ok) return Response.json({ ok: false, issues: result.issues });
    return Response.json({
      ok: true,
      analysis: {
        undertone: result.undertone,
        season: result.season,
        faceShape: result.face_shape,
        signs: result.signs.slice(0, 3).map((t) => t.slice(0, 160)),
        features: {
          eyeShape: result.eye_shape,
          eyeColour: result.eye_colour.slice(0, 40),
          lips: result.lips,
          brows: result.brows,
          contrast: result.contrast,
          hairColour: result.hair_colour.slice(0, 40),
          note: result.personal_note.slice(0, 400),
          proportions: result.proportions,
          eyeSpacing: result.eye_spacing,
          skinDepth: result.skin_depth,
          hairLength: result.hair_length,
          hairTexture: result.hair_texture,
          underEye: {
            aegyoSal: result.under_eye.aegyo_sal,
            lowerLiner: result.under_eye.lower_liner,
            lowerLashes: result.under_eye.lower_lashes,
          },
          cheekbones: result.cheekbones,
          jawline: result.jawline,
          nose: result.nose,
          standouts: [...new Set(result.standouts)].slice(0, 2),
        },
        cautions: result.cautions,
      },
      faceBox: result.face_box,
      confidence: result.confidence,
    });
  } catch (error) {
    if (error instanceof AnalysisRefused) return Response.json({ ok: false, issues: ["not_suitable"] });
    if (error instanceof OpenRouterError) {
      const detail = explainOpenRouterError(error);
      console.error(`Analysis failed. ${detail}`);
      // On your own computer, show the reason on the page too (never on the live site).
      const local = isLive() ? {} : { detail };
      if (error.status === 401 || error.status === 402 || error.status === 403) return Response.json({ error: "not_configured", ...local }, { status: 503 });
      if (error.status === 429 || error.status >= 500) return Response.json({ error: "busy", ...local }, { status: 503 });
      return Response.json({ error: "failed", ...local }, { status: 502 });
    }
    console.error("Analysis failed", error);
    return fail(500, "failed");
  }
}
