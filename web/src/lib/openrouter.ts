// Small client for OpenRouter (https://openrouter.ai), which runs Claude and the image models for Archelle.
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
 * For Claude this means Google Vertex (no retention). For pictures, only image models listed at
 * openrouter.ai/api/v1/endpoints/zdr work, except OpenAI (see imageProvider).
 */
const PRIVATE = { zdr: true, data_collection: "deny" } as const;

/**
 * OpenAI's image models have no zero-retention endpoint on OpenRouter: OpenAI never trains on API data
 * but may keep requests up to 30 days for abuse checks (the Privacy page says so). Every other image
 * model keeps the full zero-retention rule.
 */
const imageProvider = (model: string) => (model.startsWith("openai/") ? { data_collection: "deny" as const } : PRIVATE);

/** A plain-English reason for the terminal / Vercel logs, followed by OpenRouter's own message. */
export function explainOpenRouterError(e: OpenRouterError) {
  const why: Record<number, string> = {
    400: "OpenRouter did not accept the request.",
    401: "The OpenRouter key is missing or wrong. Check OPENROUTER_API_KEY, then restart the site.",
    402: "Your OpenRouter account is out of credits. Add credits at openrouter.ai/settings/credits.",
    403: "OpenRouter blocked this request. Check the key's limits and your privacy settings at openrouter.ai/settings/privacy.",
    404: "No model matched our privacy rules (zero data retention). Check openrouter.ai/settings/privacy, or pick another model.",
    408: "The AI took too long. Try again.",
    429: "Too many requests right now. Wait a minute and try again.",
  };
  const reason = why[e.status] ?? (e.status >= 500 ? "The AI provider is having trouble. Try again soon." : "Unexpected error.");
  return `${reason} (${e.message})`;
}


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
export async function editImage(opts: { model: string; prompt: string; photoDataUrl: string; references?: string[]; aspectRatio?: string }) {
  const data = await call<ImageResponse>(
    "/images",
    {
      model: opts.model,
      prompt: opts.prompt,
      input_references: [opts.photoDataUrl, ...(opts.references ?? [])].map((url) => ({ type: "image_url", image_url: { url } })),
      aspect_ratio: opts.aspectRatio ?? "4:5",
      response_format: "b64_json",
      n: 1,
      ...(opts.model.startsWith("openai/") ? { quality: "high", output_format: "jpeg" } : {}),
      provider: imageProvider(opts.model),
    },
    170_000,
  );
  if (data.error) throw new OpenRouterError(data.error.code ?? 502, data.error.message ?? "OpenRouter error");
  const img = data.data?.[0];
  if (!img?.b64_json) return null;
  return `data:${img.media_type ?? "image/png"};base64,${img.b64_json}`;
}
