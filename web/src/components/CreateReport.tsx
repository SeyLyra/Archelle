"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { clearAiPhotos } from "@/lib/ai-photos";
import { previewHeaders } from "@/lib/preview";
import { usePreviewTester } from "@/lib/use-preview-tester";
import { PLAN_KEYS, isPlan, type PlanKey } from "@/lib/plans";
import { useSiteConfig } from "@/components/SiteConfig";
import { useEffect, useId, useRef, useState } from "react";
import { OutfitPhotoPicker } from "@/components/OutfitPhotoPicker";
import { PlanPrice, SaleNote } from "@/components/PlanPrice";
import { DiscountCodeBox, type AppliedCode } from "@/components/DiscountCodeBox";
import { PlanPromise } from "@/components/PlanPromise";
import { RESULT_KEY } from "@/components/Quiz";
import { getArchetype, QUESTIONS, type Archetype } from "@/lib/archetypes";
import { loadFaceMapper, makeTryOnData } from "@/lib/face-map";
import { boxAround } from "@/lib/makeup-render";
import { saveMyReport } from "@/lib/my-report";
import type { Analysis, Life } from "@/lib/report";

type Step = "intro" | "questions" | "photos" | "reading" | "retake" | "check" | "error";
type Answers = { jewellery: string; sun: string; veins: string };
type Photo = { id: string; url: string; data: string; file: File };

const QUICK_QUESTIONS: { key: keyof Answers; prompt: string; options: [string, string][] }[] = [
  {
    key: "jewellery",
    prompt: "Which jewellery looks better on you?",
    options: [["gold", "Gold"], ["silver", "Silver"], ["both", "Both look good"]],
  },
  {
    key: "sun",
    prompt: "What does the sun do to your skin?",
    options: [["tan", "I tan easily"], ["burn_then_tan", "I burn first, then tan"], ["burn", "I burn and rarely tan"]],
  },
  {
    key: "veins",
    prompt: "In daylight, what colour are the veins on your inner wrist?",
    options: [["green", "Greenish"], ["blue", "Blue or purple"], ["mixed", "A mix of both"], ["unsure", "I can't tell"]],
  },
];

/** Optional: her days, so outfits and hair fit her real life. */
const LIFE_QUESTIONS: { key: keyof Life; prompt: string; options: [string, string][] }[] = [
  { key: "climate", prompt: "Where you live", options: [["tropical", "Hot and humid"], ["four_seasons", "Four seasons"], ["dry", "Warm and dry"]] },
  { key: "style", prompt: "Most of your days", options: [["casual", "Casual"], ["work", "Office or work"], ["modest", "Modest dressing"], ["mixed", "A mix"]] },
  { key: "height", prompt: "Your height", options: [["petite", "Petite (under 160 cm)"], ["average", "Average"], ["tall", "Tall (over 172 cm)"]] },
  { key: "hairTexture", prompt: "Your natural hair", options: [["straight", "Straight"], ["wavy", "Wavy"], ["curly", "Curly"], ["coily", "Coily"]] },
];

/** Small things in a usable photo: what they can change, so she can decide. */
const CAUTION_TEXT: Record<string, string> = {
  accessories: "You're wearing headphones, a hat or a hair accessory. Your makeovers will try to take it off, but the AI doesn't always manage it, and it can shade your face and hairline. A photo without it works best.",
  hair_over_face: "Hair falls across your face. It can hide your skin and brows, and make your face shape harder to read.",
  strong_top: "Your top is a strong colour or pattern. It can reflect onto your skin and change how your colours read.",
  harsh_shadows: "Strong shadows fall across your face, so part of your skin looks darker than it is.",
  glasses: "You're wearing glasses. Lens glare and frames can hide your eye shape and the colour around your eyes.",
};

const ISSUE_TEXT: Record<string, string> = {
  too_dark: "The photo is too dark to see your skin's true colour.",
  coloured_light: "The light is warm or coloured, which changes how your skin looks. Try daylight from a window.",
  heavy_makeup: "Makeup covers your natural colouring. A bare or nearly bare face works best.",
  filter: "A filter or beauty mode seems to be on. Please use the plain camera.",
  face_not_visible: "Your face isn't fully visible. Face the camera with hair away from your face.",
  blurry: "The photo is blurry. Hold the phone steady, or ask someone to take it.",
  not_suitable: "We couldn't read this photo. Please use a clear, recent selfie of just you.",
};

const ERROR_TEXT: Record<string, string> = {
  not_configured: "Photo analysis isn't switched on yet. Please try again later.",
  invite_only: "Reports can't be made from this link right now. Please write to us from the Contact page and we'll help.",
  busy: "We're a little busy right now. Please try again in a few minutes.",
  failed: "Something went wrong while reading your photos. Please try again.",
  network: "We couldn't reach Archelle. Check your connection and try again.",
  photo_read: "One of your photos couldn't be opened. Please choose a JPEG or PNG photo.",
};

const MAX_PHOTOS = 3;
const MAX_SIDE = 1280;

/** Shrinks a photo in the browser so only a small JPEG is sent. */
async function toJpeg(file: File): Promise<{ url: string; data: string }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const url = canvas.toDataURL("image/jpeg", 0.86);
  return { url, data: url.slice(url.indexOf(",") + 1) };
}

type FaceBox = { x: number; y: number; w: number; h: number };

/** A small square crop around her face for the colour drape. Stays in her browser. */
async function cropFace(url: string, box?: FaceBox): Promise<string | undefined> {
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const W = img.naturalWidth;
    const H = img.naturalHeight;
    const ok = box && [box.x, box.y, box.w, box.h].every((v) => Number.isFinite(v) && v >= 0 && v <= 1) && box.w > 0.05;
    const cx = ok ? (box.x + box.w / 2) * W : W / 2;
    const cy = ok ? (box.y + box.h / 2) * H : H * 0.42;
    const side = Math.min(W, H, ok ? Math.max(box.w * W, box.h * H) * 1.35 : Math.min(W, H) * 0.8);
    const sx = Math.max(0, Math.min(W - side, cx - side / 2));
    const sy = Math.max(0, Math.min(H - side, cy - side / 2));
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 320;
    canvas.getContext("2d")!.drawImage(img, sx, sy, side, side, 0, 0, 320, 320);
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return undefined;
  }
}

const primary =
  "flex min-h-[52px] w-full items-center justify-center rounded-card bg-gold px-8 text-[16px] font-medium tracking-[0.02em] text-espresso shadow-soft transition-[background-color,transform] duration-150 ease-out hover:bg-gold/90 active:scale-[0.98] sm:w-auto sm:min-w-[240px]";
const quiet =
  "inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function CreateReport() {
  const { plans } = useSiteConfig();
  const router = useRouter();
  const params = useSearchParams();
  const [archetype, setArchetype] = useState<Archetype | null | undefined>(undefined);
  const [step, setStep] = useState<Step>("intro");
  const [plan, setPlan] = useState<PlanKey>("signature");
  const tester = usePreviewTester();
  /** A discount code she applied (shown on the prices; charged once payments exist). */
  const [discount, setDiscount] = useState<AppliedCode | null>(null);
  const [email, setEmail] = useState("");
  const [showEmailError, setShowEmailError] = useState(false);
  const [consent, setConsent] = useState(false);
  const [showConsentError, setShowConsentError] = useState(false);
  const [answers, setAnswers] = useState<Answers>({ jewellery: "", sun: "", veins: "" });
  const [showAnswerError, setShowAnswerError] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  /** Signature: an optional head-to-toe photo for her outfit picture. */
  const [fullLength, setFullLength] = useState<string | undefined>(undefined);
  const [photoError, setPhotoError] = useState("");
  const [issues, setIssues] = useState<string[]>([]);
  const [cautions, setCautions] = useState<string[]>([]);
  const [life, setLife] = useState<Life>({});
  const [errorCode, setErrorCode] = useState("failed");
  /** Only sent when running on your own computer: OpenRouter's reason, for fixing the setup. */
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const firstStep = useRef(true);
  const uid = useId();

  // The archetype comes from the link, or from the quiz just taken in this tab.
  useEffect(() => {
    let slug = params.get("archetype");
    if (!slug) {
      try {
        slug = (JSON.parse(sessionStorage.getItem(RESULT_KEY) ?? "null") as { archetype?: string } | null)?.archetype ?? null;
      } catch {
        slug = null;
      }
    }
    setArchetype((slug && getArchetype(slug)) || null);
    const p = params.get("plan");
    if (isPlan(p)) setPlan(p);
  }, [params]);

  // Start loading the face-mapping engine as soon as she reaches the photo step.
  useEffect(() => {
    if (step === "photos") loadFaceMapper().catch(() => {});
  }, [step]);

  // Move focus to each step's heading so screen readers announce it.
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [step]);

  if (archetype === undefined) return <div className="min-h-[60vh]" />;

  if (archetype === null) {
    return (
      <div className="pt-6">
        <h1 className="font-serif text-[40px] font-medium leading-tight">First, find your archetype</h1>
        <p className="mt-3 max-w-[44ch] text-[17px] text-taupe">
          Your report builds on your archetype. Take the free quiz first. It takes about two minutes.
        </p>
        <Link href="/quiz" className={`${primary} mt-8`}>
          Take the quiz
        </Link>
      </div>
    );
  }

  async function addPhotos(files: FileList | null) {
    setPhotoError("");
    if (!files?.length) return;
    const room = MAX_PHOTOS - photos.length;
    const picked = Array.from(files).slice(0, room);
    try {
      const made = await Promise.all(picked.map(async (f) => ({ id: crypto.randomUUID(), file: f, ...(await toJpeg(f)) })));
      setPhotos((p) => [...p, ...made].slice(0, MAX_PHOTOS));
      if (files.length > room) setPhotoError(`You can add up to ${MAX_PHOTOS} photos.`);
    } catch {
      setPhotoError(ERROR_TEXT.photo_read);
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  /** keepGoing: she saw the photo check and chose to continue with these photos. */
  async function analyse(keepGoing = false) {
    if (!photos.length) {
      setPhotoError("Add at least one photo to continue.");
      return;
    }
    setStep("reading");
    const started = Date.now();
    // Map her face on this device while the analysis runs.
    // Uses her original, full-quality photo; the AI only gets the smaller copy.
    const mapping = makeTryOnData(photos[0].file).catch(() => null);
    let next: Step = "error";
    try {
      // The same photos and answers as a paid analysis that already came back: use it again, don't pay twice.
      const cacheKey = await analysisKey(photos.map((p) => p.data), answers);
      const cached = loadCachedAnalysis(cacheKey);
      let res: { ok: boolean } = { ok: true };
      let body: AnalyzeBody = cached ? { ok: true, analysis: cached.analysis, faceBox: cached.faceBox } : {};
      if (!cached) {
        const r = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...previewHeaders() },
          body: JSON.stringify({ photos: photos.map((p) => p.data), answers }),
        });
        res = r;
        body = (await r.json().catch(() => ({}))) as AnalyzeBody;
        if (r.ok && body.ok && body.analysis) saveCachedAnalysis(cacheKey, body.analysis, body.faceBox);
      }
      // Let the reading moment breathe, even when the answer is quick.
      await new Promise((r) => setTimeout(r, Math.max(0, 2400 - (Date.now() - started))));
      // A usable photo with small problems: show them once, and let her choose.
      const noticed = body.analysis?.cautions ?? [];
      if (res.ok && body.ok && body.analysis && noticed.length && !keepGoing) {
        setCautions(noticed);
        setStep("check");
        return;
      }
      if (res.ok && body.ok && body.analysis) {
        // Save the result first, so nothing after this can lose it.
        const analysis = { ...body.analysis, noRed: quizSaysNoRed(archetype!.slug) || undefined, life: Object.keys(life).length ? life : undefined };
        const base = { archetype: archetype!.slug, plan, analysis, createdAt: new Date().toISOString(), email: email.trim().toLowerCase() };
        saveMyReport(base);
        // Then add her photo and face map; if any of this fails, the report still opens.
        const tryOn = (await mapping) ?? undefined;
        let photo: string | undefined;
        try {
          photo = tryOn
            ? await cropFace(tryOn.photo, boxAround(tryOn.points, [10, 152, 234, 454], 0, 0))
            : await cropFace(photos[0].url, body.faceBox);
        } catch {
          photo = tryOn?.photo;
        }
        await clearAiPhotos().catch(() => {});
        saveMyReport({ ...base, photo, tryOn, outfitPhoto: plan === "signature" ? fullLength : undefined });
        router.push("/report/mine");
        return;
      }
      if (res.ok && body.ok === false) {
        setIssues(body.issues?.length ? body.issues : ["not_suitable"]);
        next = "retake";
      } else {
        setErrorCode(body.error && ERROR_TEXT[body.error] ? body.error : "failed");
        setErrorDetail(body.detail ?? null);
      }
    } catch {
      setErrorCode("network");
    }
    setStep(next);
  }

  const stepNumber = { intro: 1, questions: 2, photos: 3, reading: 3, retake: 3, check: 3, error: 3 }[step];

  return (
    <div className="pt-2">
      <div className="flex items-baseline justify-between gap-4">
        <p className="label-caps text-gold-deep">Step {stepNumber} of 3</p>
        <p className="label-caps text-taupe">{archetype.title}</p>
      </div>

      {step === "intro" && (
        <section className="rise">
          <h1 ref={headingRef} tabIndex={-1} className="mt-4 font-serif text-[44px] font-medium leading-[1.05] outline-none sm:text-[56px]">
            Your personal report, made from your photos.
          </h1>
          <p className="mt-4 max-w-[46ch] text-[17px] text-taupe">
            Three quick questions and a selfie or two. From them we find your undertone, colour season and face shape,
            then build your whole report: palette, makeup looks, hairstyles, shade list and golden rules.
          </p>
          <ul className="mt-8 grid gap-3 text-[16px]">
            {[
              "Your photos are sent securely to our partners only to make your report. Archelle never stores them, and they are never used for training.",
              "Your report, with a small copy of your photo for your colour drape, is saved on this device only.",
              "Results are an estimate from your photos and answers. Lighting can change them.",
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-[10px] size-[5px] shrink-0 rounded-full bg-gold" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <fieldset className="mt-10">
            <legend className="font-serif text-[26px] font-medium leading-snug">Choose your report</legend>
            {tester && <p className="mt-1 text-[15px] text-taupe">Test link: no payment is taken.</p>}
            <SaleNote className="mt-3" />
            <DiscountCodeBox onChange={setDiscount} />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {PLAN_KEYS.map((k) => {
                const p = plans[k];
                const on = plan === k;
                return (
                  <label
                    key={k}
                    className={`relative flex cursor-pointer flex-col rounded-card border p-5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-deep ${on ? "border-espresso bg-ivory shadow-soft" : "border-line hover:border-espresso/40"}`}
                  >
                    <input type="radio" name="plan" value={k} checked={on} onChange={() => setPlan(k)} aria-labelledby={`${uid}-plan-${k}-name`} aria-describedby={`${uid}-plan-${k}`} className="sr-only" />
                    <span id={`${uid}-plan-${k}-name`} className="flex items-baseline justify-between gap-3">
                      <span className="font-serif text-[24px] font-semibold leading-tight">{p.short}</span>
                      <PlanPrice plan={k} withCode={discount?.prices[k].withCode ? discount.prices[k].price : undefined} className="font-serif text-[28px] font-medium" />
                    </span>
                    <ul id={`${uid}-plan-${k}`} className="mt-3 grid gap-1.5 text-[15px]">
                      {p.includes.map((t) => (
                        <li key={t} className="flex gap-2">
                          <span className="mt-[9px] size-[5px] shrink-0 rounded-full bg-gold" aria-hidden="true" />
                          {t}
                        </li>
                      ))}
                    </ul>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <PlanPromise className="mt-4" />
          <div className="mt-10">
            <label htmlFor={`${uid}-email`} className="font-serif text-[26px] font-medium leading-snug">
              Where should we send your report?
            </label>
            <p id={`${uid}-email-note`} className="mt-1 text-[15px] text-taupe">
              We email you the private link as soon as it&apos;s ready, so you can open it on any device. We only use it for that.
            </p>
            <input
              id={`${uid}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setShowEmailError(false);
              }}
              aria-invalid={showEmailError || undefined}
              aria-describedby={showEmailError ? `${uid}-email-note ${uid}-email-error` : `${uid}-email-note`}
              placeholder="you@example.com"
              className="mt-3 min-h-[52px] w-full rounded-card border border-line bg-ivory px-4 text-[16px] outline-none focus:border-gold"
            />
            {showEmailError && (
              <p id={`${uid}-email-error`} role="alert" className="mt-2 text-[15px] text-espresso">
                Please type your email, like name@example.com.
              </p>
            )}
          </div>
          <label className="mt-8 flex min-h-[48px] cursor-pointer items-start gap-3 rounded-card border border-line p-4 text-[16px]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                setShowConsentError(false);
              }}
              aria-describedby={showConsentError ? `${uid}-consent-error` : undefined}
              className="mt-1 size-5 shrink-0 accent-[#8A6A3F]"
            />
            <span>
              I&apos;m 18 or older, the photos will be of me, and I agree to them being analysed for my report, as set out
              in the{" "}
              <a href="/privacy" target="_blank" rel="noopener" className="underline decoration-gold underline-offset-4">
                Privacy
              </a>{" "}
              page and{" "}
              <a href="/terms" target="_blank" rel="noopener" className="underline decoration-gold underline-offset-4">
                Terms
              </a>
              .
            </span>
          </label>
          {showConsentError && (
            <p id={`${uid}-consent-error`} role="alert" className="mt-2 text-[15px] text-espresso">
              Please tick the box to continue.
            </p>
          )}
          <button
            type="button"
            className={`${primary} mt-8`}
            onClick={() => {
              const emailOk = EMAIL_RE.test(email.trim());
              setShowEmailError(!emailOk);
              setShowConsentError(!consent);
              if (emailOk && consent) setStep("questions");
              else if (!emailOk) document.getElementById(`${uid}-email`)?.focus();
            }}
          >
            Continue
          </button>
        </section>
      )}

      {step === "questions" && (
        <section className="rise">
          <h1 ref={headingRef} tabIndex={-1} className="mt-4 font-serif text-[40px] font-medium leading-[1.08] outline-none sm:text-[52px]">
            A few quick questions
          </h1>
          <p className="mt-3 text-[17px] text-taupe">These help us read your undertone alongside your photo.</p>
          <div className="mt-8 grid gap-8">
            {QUICK_QUESTIONS.map((q) => (
              <fieldset key={q.key}>
                <legend className="font-serif text-[24px] font-medium leading-snug">{q.prompt}</legend>
                <div className="mt-3 grid gap-2">
                  {q.options.map(([value, label]) => {
                    const on = answers[q.key] === value;
                    return (
                      <label
                        key={value}
                        className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-card border px-4 text-[16px] transition-colors duration-150 ${
                          on ? "border-gold bg-cream" : "border-line hover:border-gold/60"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`${uid}-${q.key}`}
                          value={value}
                          checked={on}
                          onChange={() => {
                            setAnswers((a) => ({ ...a, [q.key]: value }));
                            setShowAnswerError(false);
                          }}
                          className="size-5 accent-[#8A6A3F]"
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
          <div className="mt-12 border-t border-line pt-8">
            <h2 className="font-serif text-[28px] font-medium leading-tight">A little about your days</h2>
            <p className="mt-2 text-[16px] text-taupe">Optional. It makes your outfit and hair advice fit your real life.</p>
            <div className="mt-6 grid gap-6">
              {LIFE_QUESTIONS.map((q) => (
                <fieldset key={q.key}>
                  <legend className="label-caps text-espresso">{q.prompt}</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {q.options.map(([value, label]) => {
                      const on = life[q.key] === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setLife((l) => ({ ...l, [q.key]: on ? undefined : value }))}
                          className={`min-h-[44px] rounded-chip border px-4 text-[15px] transition-colors duration-150 ${
                            on ? "border-gold bg-cream text-espresso" : "border-line text-espresso hover:border-gold/60"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          </div>
          {showAnswerError && (
            <p role="alert" className="mt-4 text-[15px] text-espresso">
              Please answer all three questions.
            </p>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
            <button
              type="button"
              className={primary}
              onClick={() =>
                answers.jewellery && answers.sun && answers.veins ? setStep("photos") : setShowAnswerError(true)
              }
            >
              Continue
            </button>
            <button type="button" className={quiet} onClick={() => setStep("intro")}>
              Back
            </button>
          </div>
        </section>
      )}

      {(step === "photos" || step === "retake") && (
        <section className="rise">
          <h1 ref={headingRef} tabIndex={-1} className="mt-4 font-serif text-[40px] font-medium leading-[1.08] outline-none sm:text-[52px]">
            {step === "retake" ? "Let's try a new photo" : "Add your selfies"}
          </h1>

          {step === "retake" ? (
            <div className="mt-6 rounded-card border border-line bg-cream p-5" role="status">
              <p className="label-caps text-espresso">What we noticed</p>
              <ul className="mt-3 grid gap-2 text-[16px] text-espresso">
                {issues.map((i) => (
                  <li key={i}>{ISSUE_TEXT[i] ?? ISSUE_TEXT.not_suitable}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-[17px] text-taupe">One photo works. Two or three give a steadier read.</p>
          )}

          <div className="mt-8">
            <h2 className="label-caps text-espresso">For the truest colours</h2>
            <ol className="mt-3 grid gap-2 text-[16px]">
              {[
                "Face a window in daylight. Avoid lamps and direct sun.",
                "Bare skin or very light makeup.",
                "No filters or beauty mode.",
                "Hair away from your face, looking straight at the camera.",
                "Take off headphones, glasses, hats and hair clips.",
              ].map((t, i) => (
                <li key={t} className="grid grid-cols-[28px_1fr]">
                  <span className="font-serif text-[18px] leading-[1.4] text-gold-deep" aria-hidden="true">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
          </div>

          <ul className="mt-8 grid grid-cols-3 gap-3" aria-label="Your photos">
            {photos.map((p, i) => (
              <li key={p.id} className="relative aspect-[3/4] overflow-hidden rounded-card border border-line bg-cream">
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the visitor's own photo */}
                <img src={p.url} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotos((all) => all.filter((x) => x.id !== p.id))}
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute top-0 right-0 flex size-11 items-center justify-center text-espresso"
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-ivory/90 shadow-soft">
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                    </svg>
                  </span>
                </button>
              </li>
            ))}
            {photos.length < MAX_PHOTOS && (
              <li>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-card border border-dashed border-gold text-[15px] text-espresso transition-colors duration-150 hover:bg-cream"
                >
                  <svg viewBox="0 0 24 24" className="size-6 text-gold-deep" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                  {photos.length ? "Add another" : "Add a photo"}
                </button>
              </li>
            )}
          </ul>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => addPhotos(e.target.files)}
          />
          {plan === "signature" && <OutfitPhotoPicker current={fullLength} onPick={setFullLength} />}
          {photoError && (
            <p role="alert" className="mt-3 text-[15px] text-espresso">
              {photoError}
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
            <button type="button" className={primary} onClick={() => analyse()}>
              Create my report
            </button>
            <button type="button" className={quiet} onClick={() => setStep("questions")}>
              Back
            </button>
          </div>
        </section>
      )}

      {step === "reading" && (
        <section className="fade-in flex min-h-[50vh] flex-col items-center justify-center text-center" aria-live="polite">
          <h1 ref={headingRef} tabIndex={-1} className="font-serif text-[36px] font-medium italic leading-tight outline-none">
            Creating your report…
          </h1>
          <p className="mt-3 text-[17px] text-taupe">Reading your undertone, season and face shape, then choosing your palette, looks and hair. About half a minute.</p>
          <div className="mt-10 h-px w-40 overflow-hidden bg-line" aria-hidden="true">
            <div className="reading-line h-full w-1/3 bg-gold" />
          </div>
        </section>
      )}

      {step === "check" && (
        <section className="rise">
          <h1 ref={headingRef} tabIndex={-1} className="mt-4 font-serif text-[40px] font-medium leading-[1.08] outline-none sm:text-[52px]">
            One quick photo check
          </h1>
          <p className="mt-3 max-w-[48ch] text-[17px] text-taupe">
            Your photo works, but we noticed {cautions.length === 1 ? "something" : "a few things"} that can change your result.
          </p>
          <div className="mt-6 rounded-card border border-line bg-cream p-5" role="status">
            <p className="label-caps text-espresso">What we noticed</p>
            <ul className="mt-3 grid gap-3 text-[16px] text-espresso">
              {cautions.map((c) => (
                <li key={c}>{CAUTION_TEXT[c] ?? CAUTION_TEXT.accessories}</li>
              ))}
            </ul>
          </div>
          <p className="mt-6 max-w-[48ch] text-[16px]">
            For the truest read: a bare neck or a plain light top, hair back, no headphones, facing a window in daylight.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
            <button type="button" className={primary} onClick={() => setStep("photos")}>
              Use a new photo
            </button>
            <button type="button" className={quiet} onClick={() => analyse(true)}>
              Continue with this photo
            </button>
          </div>
        </section>
      )}

      {step === "error" && (
        <section className="rise">
          <h1 ref={headingRef} tabIndex={-1} className="mt-4 font-serif text-[40px] font-medium leading-tight outline-none">
            We couldn&apos;t make your report
          </h1>
          <p role="alert" className="mt-3 max-w-[44ch] text-[17px] text-espresso">
            {ERROR_TEXT[errorCode]}
          </p>
          {errorDetail && (
            <p className="mt-4 max-w-[60ch] rounded-card border border-line bg-cream p-4 text-[14px] text-taupe">
              <span className="label-caps mr-2 text-gold-deep">For you, the owner</span>
              {errorDetail}
            </p>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
            <button type="button" className={primary} onClick={() => analyse()}>
              Try again
            </button>
            <button type="button" className={quiet} onClick={() => setStep("photos")}>
              Change photos
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

type AnalyzeBody = {
  ok?: boolean;
  analysis?: Analysis;
  faceBox?: FaceBox;
  issues?: string[];
  error?: string;
  detail?: string;
};

const CACHE_KEY = "archelle-last-analysis";

/** A fingerprint of her photos and answers (never sent anywhere). */
async function analysisKey(photos: string[], answers: unknown) {
  try {
    const bytes = new TextEncoder().encode(JSON.stringify([photos, answers]));
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return null;
  }
}

function loadCachedAnalysis(key: string | null): { analysis: Analysis; faceBox?: FaceBox } | null {
  if (!key) return null;
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
    return c?.key === key && c.analysis ? { analysis: c.analysis, faceBox: c.faceBox } : null;
  } catch {
    return null;
  }
}

function saveCachedAnalysis(key: string | null, analysis: Analysis, faceBox?: FaceBox) {
  if (!key) return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ key, analysis, faceBox, at: Date.now() }));
  } catch {
    /* storage full: nothing to keep */
  }
}

/** Her quiz said a bold red lipstick is "too much" on her (question 3, first answer), for this archetype's quiz. */
function quizSaysNoRed(archetype: string): boolean {
  for (const store of [sessionStorage, localStorage]) {
    try {
      const r = JSON.parse(store.getItem(RESULT_KEY) ?? "null") as { archetype?: string; answers?: number[] } | null;
      if (r?.archetype === archetype && Array.isArray(r.answers)) return r.answers[QUESTIONS.findIndex((q) => q.id === "q3")] === 0;
    } catch {
      /* storage unavailable */
    }
  }
  return false;
}
