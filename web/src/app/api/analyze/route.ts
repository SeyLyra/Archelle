import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { previewAllowed } from "@/lib/preview";
import { OpenRouterError } from "@/lib/openrouter";
import { AnalysisRefused, QuickAnswers, analysePhotos, fakeAnalysis } from "@/lib/analyze";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_PHOTO_CHARS = 2_000_000; // ~1.5 MB JPEG as base64; the browser sends ~1280px images
const Body = z.object({
  photos: z.array(z.string().min(1000).max(MAX_PHOTO_CHARS).regex(/^[A-Za-z0-9+/=]+$/)).min(1).max(3),
  answers: QuickAnswers,
});

/** Local testing without a real API call. Never active on Vercel. */
const fakeMode = () => process.env.ARCHELLE_FAKE_SERVICES === "1" && !process.env.VERCEL;

// Small safety net until payment gates this route: 6 analyses per visitor per hour.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6;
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

  try {
    const result = fakeMode() ? fakeAnalysis() : await analysePhotos(body.photos, body.answers);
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
        },
      },
      faceBox: result.face_box,
      confidence: result.confidence,
    });
  } catch (error) {
    if (error instanceof AnalysisRefused) return Response.json({ ok: false, issues: ["not_suitable"] });
    if (error instanceof OpenRouterError) {
      console.error("Analysis OpenRouter error", error.status, error.message);
      if (error.status === 401 || error.status === 402 || error.status === 403) return fail(503, "not_configured");
      if (error.status === 429 || error.status >= 500) return fail(503, "busy");
      return fail(502, "failed");
    }
    if (error instanceof Anthropic.AuthenticationError) return fail(503, "not_configured");
    if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError) return fail(503, "busy");
    if (error instanceof Anthropic.APIError) {
      console.error("Analysis API error", error.status, error.message);
      return fail(502, "failed");
    }
    if (error instanceof Anthropic.AnthropicError) return fail(503, "not_configured"); // e.g. no API key
    console.error("Analysis failed", error);
    return fail(500, "failed");
  }
}
