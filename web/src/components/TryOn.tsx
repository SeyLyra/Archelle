"use client";

import { AiPhoto } from "@/components/AiPhoto";
import { makeAiPhoto } from "@/lib/ai-make";
import { defaultLip, defaultLiner, paintLookImage } from "@/lib/tryon-image";
import { CONTRAST_WHY, EYE_WHY, LIP_WHY } from "@/lib/tryon-copy";
import { useEffect, useMemo, useState } from "react";
import { usePdfMode } from "@/lib/pdf-mode";
import type { TryOnData } from "@/lib/face-map";
import { boxAround, fitAspect, REGION, type LinerStyle } from "@/lib/makeup-render";
import type { Report } from "@/lib/report";

type Box = { x: number; y: number; w: number; h: number };

/** Shows one region of a photo, scaled to fill the frame. */
function Crop({ src, box, label }: { src: string; box: Box; label: string }) {
  return (
    <div className="relative overflow-hidden rounded-chip bg-cream" style={{ aspectRatio: `${box.w * 4} / ${box.h * 5}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- her own photo, made in her browser */}
      <img
        src={src}
        alt={label}
        className="absolute max-w-none"
        style={{ width: `${100 / box.w}%`, left: `${(-box.x / box.w) * 100}%`, top: `${(-box.y / box.h) * 100}%` }}
      />
    </div>
  );
}

const chip = (on: boolean) =>
  `inline-flex min-h-[44px] items-center gap-2 rounded-chip border px-3 text-[15px] transition-colors duration-150 ${
    on ? "border-gold bg-cream text-espresso" : "border-line text-espresso hover:border-gold/60"
  }`;

const LINER_STYLES: [LinerStyle, string][] = [
  ["wing", "Soft wing"],
  ["line", "Thin line"],
  ["smudge", "Smudged"],
];


type TryOnProps = {
  report: Report;
  data: TryOnData;
  /** Signature reports: how many glam photos are left, and a callback when one is made. */
  glam?: { onUsed: () => void; reportId: string };
};

/** Paints her photo with each look. In the PDF copy, every look is shown at once. */
export function TryOn(props: TryOnProps) {
  return usePdfMode() ? <TryOnPrint {...props} /> : <TryOnLive {...props} />;
}

function useCloseUps(data: TryOnData) {
  return useMemo(
    () => ({
      eyes: fitAspect(boxAround(data.points, REGION.eyes, 0.06, 0.2), 2.2),
      lips: fitAspect(boxAround(data.points, REGION.lips, 0.3, 0.5), 1.6),
      cheek: fitAspect(boxAround(data.points, REGION.cheek, 0.05, 0.05), 1),
    }),
    [data.points],
  );
}

function TryOnPrint({ report, data, glam }: TryOnProps) {
  const keys = report.features?.keys;
  const boxes = useCloseUps(data);
  const [painted, setPainted] = useState<string[] | null>(null);
  useEffect(() => {
    Promise.all(report.looks.map((l) => paintLookImage(report, data, l)))
      .then(setPainted)
      .catch(() => setPainted([]));
  }, [report, data]);

  return (
    <div className="mt-8" data-pdf-pending={painted ? undefined : ""}>
      {keys && (
        <div className="rounded-card bg-cream p-5 text-[16px]">
          <p className="label-caps text-espresso">Made for you</p>
          <p className="mt-2">Eyes: {EYE_WHY[keys.eyeShape]}</p>
          <p className="mt-1">Lips: {LIP_WHY[keys.lips]}</p>
          <p className="mt-1">Cheeks: {CONTRAST_WHY[keys.contrast]}</p>
        </div>
      )}
      {painted?.map((after, i) => {
        const look = report.looks[i];
        return (
          <div key={look.name} className="mt-6 rounded-card border border-line p-5" data-pdf-keep>
            <p className="label-caps text-gold-deep">
              Look {i + 1} · {look.time}
            </p>
            <h3 className="mt-1 font-serif text-[26px] font-medium leading-tight">{look.name}</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                ["Before", data.photo],
                ["After", after],
              ].map(([label, src]) => (
                <figure key={label}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- her own photo, made in her browser */}
                  <img src={src} alt={`${label}: ${look.name}`} className="aspect-[4/5] w-full rounded-chip object-cover" />
                  <figcaption className="mt-1 text-[13px] text-taupe">{label}</figcaption>
                </figure>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {(
                [
                  ["Eyes", boxes.eyes],
                  ["Lips", boxes.lips],
                  ["Cheek", boxes.cheek],
                ] as const
              ).map(([label, box]) => (
                <figure key={label}>
                  <Crop src={after} box={box} label={`${label}, ${look.name}`} />
                  <figcaption className="mt-1 text-[13px] text-taupe">{label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        );
      })}
      {glam && (
        <AiPhoto
          kind="glam"
          photo={data.photo}
          subject=""
          eyebrow="Full glam photos"
          title="You, in full glam."
          body=""
          payload={{}}
          onUsed={glam.onUsed}
          reportId={glam.reportId}
        />
      )}
      <p className="mt-6 text-[14px] text-taupe">
        A digital preview made on your device. Real products look a little different on skin; use it to choose, then trust the mirror.
      </p>
    </div>
  );
}

function TryOnLive({
  report,
  data,
  glam,
}: TryOnProps) {
  const keys = report.features?.keys;
  const [lookIndex, setLookIndex] = useState(0);
  const look = report.looks[lookIndex];
  const [liner, setLiner] = useState<LinerStyle>(defaultLiner(look, keys?.eyeShape));
  const [lip, setLip] = useState<"everyday" | "statement">(defaultLip(report, look));
  const [after, setAfter] = useState<string | null>(null);
  const [split, setSplit] = useState(50);

  const boxes = useCloseUps(data);

  // Signature: all three full-glam photos are made as soon as the report opens, no button needed.
  const glamReport = glam?.reportId;
  const glamUsed = glam?.onUsed;
  useEffect(() => {
    if (!glamReport || !glamUsed) return;
    report.looks.forEach((l, i) =>
      makeAiPhoto({ reportId: glamReport, kind: "glam", subject: l.name, photo: data.photo, payload: glamPayload(report, i) }).then(
        (made) => made && glamUsed(),
      ),
    );
  }, [glamReport, glamUsed, report, data.photo]);

  function chooseLook(i: number) {
    setLookIndex(i);
    const l = report.looks[i];
    setLiner(defaultLiner(l, keys?.eyeShape));
    setLip(defaultLip(report, l));
  }

  // Paint the look whenever a choice changes.
  useEffect(() => {
    let cancelled = false;
    paintLookImage(report, data, look, liner, lip)
      .then((url) => {
        if (!cancelled) setAfter(url);
      })
      .catch(() => {
        /* leave the last picture in place */
      });
    return () => {
      cancelled = true;
    };
  }, [data, look, liner, lip, report]);

  const lipShade = lip === "statement" ? report.tryOn.statement : report.tryOn.everyday;
  const eyeShape = report.features?.readings.find((r) => r.label === "Eyes")?.result;
  const lipsShape = report.features?.readings.find((r) => r.label === "Lips")?.result;

  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a look">
        {report.looks.map((l, i) => (
          <button key={l.name} type="button" aria-pressed={i === lookIndex} className={chip(i === lookIndex)} onClick={() => chooseLook(i)}>
            {l.name}
          </button>
        ))}
      </div>

      {/* Before / after */}
      <div className="relative mt-5 aspect-[4/5] overflow-hidden rounded-card border border-line bg-cream">
        {after && (
          // eslint-disable-next-line @next/next/no-img-element -- painted in her browser
          <img src={after} alt={`You wearing ${look.name}`} className="absolute inset-0 size-full object-cover" />
        )}
        {/* eslint-disable-next-line @next/next/no-img-element -- her own photo */}
        <img
          src={data.photo}
          alt="You without makeup"
          className="absolute inset-0 size-full object-cover"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        />
        <div className="pointer-events-none absolute inset-y-0 w-px bg-gold" style={{ left: `${split}%` }} aria-hidden="true" />
        <div
          className="pointer-events-none absolute top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold bg-ivory text-espresso shadow-soft"
          style={{ left: `${split}%` }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="label-caps pointer-events-none absolute top-3 left-3 rounded-chip bg-ivory/85 px-2 py-1 text-espresso">Before</span>
        <span className="label-caps pointer-events-none absolute top-3 right-3 rounded-chip bg-ivory/85 px-2 py-1 text-espresso">After</span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Compare before and after"
          className="absolute inset-0 size-full cursor-ew-resize opacity-0"
        />
      </div>
      <p className="mt-2 text-[14px] text-taupe">Drag across your photo to compare.</p>
      {data.quality && data.quality !== "good" && (
        <p className="mt-4 rounded-card bg-cream p-4 text-[15px] text-espresso">
          {data.quality === "small" ? "Your face is quite small in this photo" : "This photo is a little soft"}, so the makeup is
          softened to match it. For a crisper try-on, make your report again with a closer selfie in daylight.
        </p>
      )}

      {after && (
        <div className="mt-10 grid gap-6">
          <div className="rounded-card border border-line p-5 sm:p-6">
            <p className="label-caps text-gold-deep">Your eyes{eyeShape ? ` · ${eyeShape}` : ""}</p>
            <h3 className="mt-1 font-serif text-[26px] font-medium leading-tight">
              {LINER_STYLES.find(([k]) => k === liner)?.[1] ?? "No liner"} in {report.tryOn.liner.name.toLowerCase()}
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <figure><Crop src={data.photo} box={boxes.eyes} label="Your eyes before" /><figcaption className="mt-1 text-[13px] text-taupe">Before</figcaption></figure>
              <figure><Crop src={after} box={boxes.eyes} label="Your eyes after" /><figcaption className="mt-1 text-[13px] text-taupe">After</figcaption></figure>
            </div>
            {keys && <p className="mt-4 text-[16px]">{EYE_WHY[keys.eyeShape]}</p>}
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Liner style">
              {LINER_STYLES.map(([k, label]) => (
                <button key={k} type="button" aria-pressed={liner === k} className={chip(liner === k)} onClick={() => setLiner(k)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-card border border-line p-5 sm:p-6">
            <p className="label-caps text-gold-deep">Your lips{lipsShape ? ` · ${lipsShape}` : ""}</p>
            <h3 className="mt-1 font-serif text-[26px] font-medium leading-tight">{lipShade.name}</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <figure><Crop src={data.photo} box={boxes.lips} label="Your lips before" /><figcaption className="mt-1 text-[13px] text-taupe">Before</figcaption></figure>
              <figure><Crop src={after} box={boxes.lips} label="Your lips after" /><figcaption className="mt-1 text-[13px] text-taupe">After</figcaption></figure>
            </div>
            {keys && <p className="mt-4 text-[16px]">{LIP_WHY[keys.lips]}</p>}
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Lip shade">
              {(["everyday", "statement"] as const).map((k) => {
                const s = k === "statement" ? report.tryOn.statement : report.tryOn.everyday;
                return (
                  <button key={k} type="button" aria-pressed={lip === k} className={chip(lip === k)} onClick={() => setLip(k)}>
                    <span className="size-4 rounded-full border border-espresso/10" style={{ backgroundColor: s.hex }} aria-hidden="true" />
                    {k === "statement" ? "Statement" : "Everyday"} · {s.name}
                  </button>
                );
              })}
            </div>
          </div>

          {look.chart.blush && (
            <div className="rounded-card border border-line p-5 sm:p-6">
              <p className="label-caps text-gold-deep">Your cheeks · {report.faceShape.result} face</p>
              <h3 className="mt-1 font-serif text-[26px] font-medium leading-tight">Blush placed for your face shape</h3>
              {keys && <p className="mt-2 text-[16px]">{CONTRAST_WHY[keys.contrast]}</p>}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <figure><Crop src={data.photo} box={boxes.cheek} label="Your cheek before" /><figcaption className="mt-1 text-[13px] text-taupe">Before</figcaption></figure>
                <figure><Crop src={after} box={boxes.cheek} label="Your cheek after" /><figcaption className="mt-1 text-[13px] text-taupe">After</figcaption></figure>
              </div>
            </div>
          )}
        </div>
      )}

      {glam && (
        <AiPhoto
          kind="glam"
          photo={data.photo}
          subject={look.name}
          eyebrow="Full glam photo"
          title={`See ${look.name} done properly.`}
          body="The whole look done properly on your own selfie, photo-real: skin, eyes, cheeks and lips together, in your shades. Your face stays your face."
          payload={glamPayload(report, lookIndex)}
          onUsed={glam.onUsed}
          reportId={glam.reportId}
          auto
        />
      )}

      <p className="mt-6 text-[14px] text-taupe">
        A digital preview made on your device. Real products look a little different on skin; use it to choose, then trust the mirror.
      </p>
    </div>
  );
}

/** Where each shade of a look goes, so the AI paints one colour per spot instead of guessing. */
function placementFor(look: Report["looks"][number]) {
  const named = (hex?: string) => (hex ? look.shades.find((x) => x.hex === hex) ?? { name: "Soft", hex } : undefined);
  const c = look.chart;
  return { blush: named(c.blush), contour: named(c.contour), lid: named(c.lid), crease: named(c.crease), highlight: c.highlight };
}

/** What the full-glam photo of a look asks for: the look's own lip and liner, adapted to her eyes. */
function glamPayload(report: Report, i: number) {
  const look = report.looks[i];
  const keys = report.features?.keys;
  return {
    look: look.name,
    lips: defaultLip(report, look) === "statement" ? report.tryOn.statement : report.tryOn.everyday,
    liner: defaultLiner(look, keys?.eyeShape),
    linerShade: report.tryOn.liner,
    step: i + 1,
    placement: placementFor(look),
    eyeShape: keys?.eyeShape,
  };
}
