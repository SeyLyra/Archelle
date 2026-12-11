"use client";

import { useEffect, useState } from "react";
import { usePdfMode } from "@/lib/pdf-mode";
import { previewHeaders } from "@/lib/preview";
import { listAiPhotos, saveAiPhoto, type AiPhotoRecord } from "@/lib/ai-photos";

export type AiPhotoKind = "glam" | "outfit";

type Props = {
  kind: AiPhotoKind;
  /** Her try-on photo (JPEG data URL): shown before, and sent to make the picture. */
  photo: string;
  /** What to make. Changing it offers a new picture. */
  subject: string;
  eyebrow: string;
  title: string;
  body: string;
  /** Everything else /api/glam needs for this kind. */
  payload: Record<string, unknown>;
  remaining: number;
  onUsed: () => void;
  /** Her report's id: pictures are kept in this browser under it. */
  reportId: string;
};

type State =
  | { step: "idle" }
  | { step: "making" }
  | { step: "done"; image: string; subject: string }
  | { step: "error"; message: string };

const MESSAGES: Record<string, string> = {
  invite_only: "AI pictures are invite-only during our early preview.",
  busy: "Lots of pictures are being made right now. Please try again in a few minutes.",
  not_configured: "AI pictures aren't switched on yet. Please check back soon.",
  no_image: "This photo didn't work. Try making your report again with a clear, front-facing selfie.",
};

/** An AI picture of her, made from her own selfie through Gemini: full glam or an outfit. */
export function AiPhoto(props: Props) {
  return usePdfMode() ? <AiPhotoPrint {...props} /> : <AiPhotoLive {...props} />;
}

/** In the PDF copy: every picture she made, side by side. Nothing if she made none. */
function AiPhotoPrint({ kind, eyebrow, title, reportId }: Props) {
  const [album, setAlbum] = useState<AiPhotoRecord[] | null>(null);
  useEffect(() => {
    listAiPhotos(reportId)
      .then((all) => setAlbum(all.filter((p) => p.kind === kind)))
      .catch(() => setAlbum([]));
  }, [reportId, kind]);

  if (!album) return <div data-pdf-pending="" />;
  if (!album.length) return null;
  return (
    <section className="mt-10 rounded-card border border-line p-6">
      <p className="label-caps text-gold-deep">{eyebrow}</p>
      <h3 className="mt-2 font-serif text-[30px] font-medium leading-tight">{title}</h3>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {album.map((p) => (
          <figure key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element -- made for her, kept in her browser */}
            <img src={p.image} alt={`You, ${p.subject}`} className={`aspect-[4/5] w-full rounded-chip bg-cream ${kind === "outfit" ? "object-contain" : "object-cover"}`} />
            <figcaption className="mt-1 text-[13px] text-taupe">{p.subject.charAt(0).toUpperCase() + p.subject.slice(1)}</figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-taupe">Made by AI from your photo, so small details can change.</p>
    </section>
  );
}

function AiPhotoLive({ kind, photo, subject, eyebrow, title, body, payload, remaining, onUsed, reportId }: Props) {
  const [state, setState] = useState<State>({ step: "idle" });
  const [album, setAlbum] = useState<AiPhotoRecord[]>([]);

  // Show the pictures she made before, newest first.
  useEffect(() => {
    let live = true;
    listAiPhotos(reportId).then((all) => {
      if (!live) return;
      const mine = all.filter((p) => p.kind === kind);
      setAlbum(mine);
      const last = mine[mine.length - 1];
      if (last) setState((s) => (s.step === "idle" ? { step: "done", image: last.image, subject: last.subject } : s));
    });
    return () => {
      live = false;
    };
  }, [reportId, kind]);
  const headingId = `ai-${kind}-h`;

  async function make() {
    if (remaining <= 0) return;
    setState({ step: "making" });
    try {
      const res = await fetch("/api/glam", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...previewHeaders() },
        body: JSON.stringify({ kind, photo, ...payload }),
      });
      const data = (await res.json().catch(() => ({}))) as { image?: string; error?: string };
      if (!res.ok || !data.image) {
        setState({ step: "error", message: MESSAGES[data.error ?? ""] ?? "Something went wrong. Please try again." });
        return;
      }
      onUsed();
      setState({ step: "done", image: data.image, subject });
      const saved = await saveAiPhoto({ report: reportId, kind, subject, image: data.image });
      if (saved) setAlbum((a) => [...a, saved]);
    } catch {
      setState({ step: "error", message: "We couldn't reach the studio. Check your connection and try again." });
    }
  }

  const stale = state.step === "done" && state.subject !== subject;
  const canMake = remaining > 0;
  const label =
    state.step === "making"
      ? "Creating…"
      : stale
        ? `Create ${subject} instead`
        : state.step === "done"
          ? "Make another"
          : kind === "glam"
            ? "Create my glam photo"
            : "Create my outfit photo";

  return (
    <section aria-labelledby={headingId} className="mt-10 overflow-hidden rounded-card border border-line">
      <div className="grid md:grid-cols-[1fr_1.1fr]">
        <div className="relative aspect-[4/5] bg-cream">
          {state.step === "done" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={state.image}
              alt={`You, ${state.subject}`}
              className={`size-full ${kind === "outfit" ? "object-contain" : "object-cover"}`}
            />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="" className={`size-full object-cover ${state.step === "making" ? "opacity-60 blur-[2px]" : ""}`} />
              {state.step === "making" && (
                <div className="absolute inset-0 flex items-center justify-center" role="status">
                  <p className="rounded-chip bg-ivory px-4 py-2 text-[15px] shadow-soft">
                    {kind === "glam" ? "Doing your makeup…" : "Dressing you…"} about 20 seconds
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-8">
          <p className="label-caps text-gold-deep">{eyebrow}</p>
          <h3 id={headingId} className="mt-2 font-serif text-[30px] font-medium leading-tight">
            {title}
          </h3>
          <p className="mt-3 text-[16px]">{body}</p>

          {state.step === "error" && (
            <p role="alert" className="mt-4 rounded-chip bg-cream px-4 py-3 text-[15px] text-espresso">
              {state.message}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {canMake && (
              <button
                type="button"
                onClick={make}
                disabled={state.step === "making"}
                className="min-h-[48px] rounded-card bg-gold px-6 text-[16px] font-medium text-espresso shadow-soft transition-colors hover:bg-gold/90 disabled:opacity-60"
              >
                {label}
              </button>
            )}
            {state.step === "done" && (
              <a
                href={state.image}
                download={`archelle-${kind}-${state.subject.toLowerCase().replace(/[^a-z]+/g, "-")}.png`}
                className="inline-flex min-h-[48px] items-center rounded-card border border-espresso/20 px-6 text-[16px] font-medium hover:border-espresso"
              >
                Save photo
              </a>
            )}
          </div>
          {album.length > 1 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Your pictures">
              {album.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setState({ step: "done", image: p.image, subject: p.subject })}
                    aria-pressed={state.step === "done" && state.image === p.image}
                    aria-label={`Show picture ${i + 1}`}
                    className="block size-14 overflow-hidden rounded-chip border-2 border-transparent aria-pressed:border-espresso"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" className="size-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[15px]" aria-live="polite">
            {remaining > 0 ? `${remaining} of 3 left in your report` : "You've made all 3 pictures in your report."}
          </p>

          <p className="mt-4 text-[14px] text-taupe">
            Made by AI from your photo, so small details can change. Your photo is sent to our image partner (Google) only to make this
            picture. It is never used to train AI and Archelle doesn&apos;t keep it; Google may hold it briefly for safety checks. It stays in this browser and goes into your PDF.
          </p>
        </div>
      </div>
    </section>
  );
}
