// Small client for OpenRouter (https://openrouter.ai), which runs both Claude and Gemini for Archelle.
// The key comes from the OPENROUTER_API_KEY environment variable and never reaches the browser.

const BASE = "https://openrouter.ai/api/v1";

export class OpenRouterError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Privacy for every call: only providers that don't train on the data (data_collection: deny)
 * and only Zero Data Retention endpoints (zdr). If no such endpoint is up, the call fails
 * rather than falling back to one that keeps photos.
 * For Claude this means Google Vertex (no retention). For Gemini images, Google's ZDR endpoint
 * keeps a "safety retention" copy only for abuse checks, unless the account is set to "ZDR only".
 */
const PRIVATE = { zdr: true, data_collection: "deny" } as const;

export const hasOpenRouter = () => Boolean(process.env.OPENROUTER_API_KEY);

async function call<T>(path: string, body: unknown, timeoutMs: number): Promise<T> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new OpenRouterError(401, "OPENROUTER_API_KEY is not set");
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "X-Title": "Archelle",
      ...(process.env.SITE_URL ? { "HTTP-Referer": process.env.SITE_URL } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new OpenRouterError(res.status, `OpenRouter ${res.status}: ${text.slice(0, 300)}`);
  }
  return (await res.json()) as T;
}

type ChatResponse = {
  choices?: { finish_reason?: string | null; message?: { content?: string | null; refusal?: string | null } }[];
  error?: { code?: number; message?: string };
};

export type ChatResult = { text: string | null; refused: boolean };

/** One chat call that must answer with JSON matching `schema`. Photos are base64 JPEGs. */
export async function chatJson(opts: {
  model: string;
  system: string;
  photos: string[];
  text: string;
  schema: object;
  effort?: "low" | "medium" | "high";
  maxTokens?: number;
}): Promise<ChatResult> {
  const data = await call<ChatResponse>(
    "/chat/completions",
    {
      model: opts.model,
      max_tokens: opts.maxTokens ?? 16000,
      reasoning: { effort: opts.effort ?? "medium" },
      response_format: { type: "json_schema", json_schema: { name: "result", strict: true, schema: opts.schema } },
      provider: { ...PRIVATE, require_parameters: true },
      messages: [
        { role: "system", content: opts.system },
        {
          role: "user",
          content: [
            ...opts.photos.map((b64) => ({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${b64}` } })),
            { type: "text", text: opts.text },
          ],
        },
      ],
    },
    110_000,
  );
  if (data.error) throw new OpenRouterError(data.error.code ?? 502, data.error.message ?? "OpenRouter error");
  const choice = data.choices?.[0];
  const refused = Boolean(choice?.message?.refusal) || choice?.finish_reason === "content_filter" || choice?.finish_reason === "refusal";
  return { text: choice?.message?.content ?? null, refused };
}

type ImageResponse = { data?: { b64_json?: string; media_type?: string }[]; error?: { code?: number; message?: string } };

/** Edit one photo with an image model. Returns a data URL, or null if the model made no image. */
export async function editImage(opts: { model: string; prompt: string; photoDataUrl: string; aspectRatio?: string }) {
  const data = await call<ImageResponse>(
    "/images",
    {
      model: opts.model,
      prompt: opts.prompt,
      input_references: [{ type: "image_url", image_url: { url: opts.photoDataUrl } }],
      aspect_ratio: opts.aspectRatio ?? "4:5",
      response_format: "b64_json",
      n: 1,
      provider: PRIVATE,
    },
    110_000,
  );
  if (data.error) throw new OpenRouterError(data.error.code ?? 502, data.error.message ?? "OpenRouter error");
  const img = data.data?.[0];
  if (!img?.b64_json) return null;
  return `data:${img.media_type ?? "image/png"};base64,${img.b64_json}`;
}
