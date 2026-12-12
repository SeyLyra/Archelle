"use client";

import { useEffect, useState } from "react";
import { ZoomButton } from "./ZoomButton";
import { usePdfMode } from "@/lib/pdf-mode";
import { listAiPhotos, type AiPhotoRecord } from "@/lib/ai-photos";
import { aiMakeState, makeAiPhoto, subscribeAiMake } from "@/lib/ai-make";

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
  onUsed: () => void;
  /** Her report's id: pictures are kept in this browser under it. */
  reportId: string;
  /** Made by itself when the report opens (makeup looks): no button, just the picture. */
  auto?: boolean;
};


/** An AI picture of her, made from her own selfie through an AI image model: full glam or an outfit. */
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
          <figure key={p.id} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- made for her, kept in her browser */}
            <img src={p.image} alt={`You, ${p.subject}`} className={`aspect-[4/5] w-full rounded-chip bg-cream ${kind === "outfit" ? "object-contain" : "object-cover"}`} />
            <ZoomButton name={p.subject} photos={[{ label: "Photo", src: p.image, alt: `You, ${p.subject}` }]} />
            <figcaption className="mt-1 text-[13px] text-taupe">{p.subject.charAt(0).toUpperCase() + p.subject.slice(1)}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function AiPhotoLive({ kind, photo, subject, eyebrow, title, body, payload, onUsed, reportId, auto }: Props) {
  const [album, setAlbum] = useState<AiPhotoRecord[]>([]);
  const [, rerender] = useState(0);

  useEffect(() => {
    let live = true;
    const load = () =>
      listAiPhotos(reportId).then((all) => {
        if (live) setAlbum(all.filter((p) => p.kind === kind));
      });
    load();
    const off = subscribeAiMake(() => {
      rerender((n) => n + 1);
      load();
    });
    return () => {
      live = false;
      off();
    };
  }, [reportId, kind]);

  const state = aiMakeState(reportId, kind, subject);
  // One picture per look (or one outfit picture): once made, it is part of the report.
  const made = state?.record ?? album.find((p) => p.subject === subject);
  // Makeup pictures are made by themselves as soon as the report opens; this only shows "waiting" until then.
  const making = Boolean(state?.making) || (auto && !made && !state?.error);
  const headingId = `ai-${kind}-h`;

  async function make() {
    if (made) return;
    if (await makeAiPhoto({ reportId, kind, subject, photo, payload, retry: true })) onUsed();
  }

  return (
    <section aria-labelledby={headingId} className="mt-10 overflow-hidden rounded-card border border-line">
      <div className="grid md:grid-cols-[1fr_1.1fr]">
        <div className="relative aspect-[4/5] bg-cream">
          {made ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={made.image}
              alt={`You, ${subject}`}
              className={`size-full ${kind === "outfit" ? "object-contain" : "object-cover"}`}
            />
          ) : null}
          {made && <ZoomButton name={subject} photos={[{ label: "Photo", src: made.image, alt: `You, ${subject}` }]} />}
          {made ? null : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="" className={`size-full object-cover ${making ? "opacity-60 blur-[2px]" : ""}`} />
              {making && (
                <div className="absolute inset-0 flex items-center justify-center" role="status">
                  <p className="rounded-chip bg-ivory px-4 py-2 text-[15px] shadow-soft">
                    {kind === "glam" ? "Doing your makeup…" : "Dressing you…"} about a minute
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

          {state?.error && !made && (
            <p role="alert" className="mt-4 rounded-chip bg-cream px-4 py-3 text-[15px] text-espresso">
              {state.error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {made ? (
              <a
                href={made.image}
                download={`archelle-${kind}-${subject.toLowerCase().replace(/[^a-z]+/g, "-")}.png`}
                className="inline-flex min-h-[48px] items-center rounded-card border border-espresso/20 px-6 text-[16px] font-medium hover:border-espresso"
              >
                Save photo
              </a>
            ) : (
              (!auto || state?.error) && (
                <button
                  type="button"
                  onClick={make}
                  disabled={making}
                  className="min-h-[48px] rounded-card bg-gold px-6 text-[16px] font-medium text-espresso shadow-soft transition-colors hover:bg-gold/90 disabled:opacity-60"
                >
                  {making ? "Creating…" : state?.error ? "Try again" : "Create my outfit photo"}
                </button>
              )
            )}
          </div>
          {!made && !auto && (
            <p className="mt-3 text-[15px]">One picture, made once. Add your full-length photo above first for the best result.</p>
          )}

          <p className="mt-4 text-[14px] text-taupe">
            Your photo is sent to our image partner only to make this
            picture and is never used for training. Archelle doesn&apos;t keep it. The picture stays in this browser and goes into your PDF.
          </p>
        </div>
      </div>
    </section>
  );
}
