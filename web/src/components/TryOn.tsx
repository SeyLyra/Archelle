"use client";

import { AiPhoto } from "@/components/AiPhoto";
import { useEffect, useMemo, useRef, useState } from "react";
import type { TryOnData } from "@/lib/face-map";
import { boxAround, fitAspect, paintLook, REGION, type LinerStyle } from "@/lib/makeup-render";
import type { Contrast, EyeShape, Lips } from "@/lib/report-features";
import type { MakeupLook, Report } from "@/lib/report";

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

/** The look's liner, adapted to her eye shape (a smooth monolid shows a soft smudge best). */
const defaultLiner = (l: MakeupLook, eye?: EyeShape): LinerStyle =>
  !l.chart.liner ? "none" : l.chart.wing ? "wing" : eye === "monolid" ? "smudge" : "line";

const EYE_WHY: Record<EyeShape, string> = {
  almond: "Follows your natural almond shape, lifting slightly at the outer corner.",
  round: "Extended and kept low in angle, to lengthen round eyes.",
  hooded: "Kept thin and close to the lashes, with a steeper wing, so it still shows when your eyes are open.",
  monolid: "Drawn thicker so it shows on a smooth lid, and softly smudged upwards.",
  downturned: "Angled upwards at the outer corner to lift your eyes.",
  upturned: "Short and nearly level, to balance your natural lift.",
};
const LIP_WHY: Record<Lips, string> = {
  full: "Lined just inside your natural edge for a crisp, polished shape.",
  balanced: "Following your natural lip line.",
  thin_upper: "The upper lip line is raised a touch to balance your fuller lower lip.",
  thin: "Gently overlined for a softly fuller look.",
};
const CONTRAST_WHY: Record<Contrast, string> = {
  low: "Kept soft and sheer to suit your low contrast.",
  medium: "Medium strength, to match your medium contrast.",
  high: "A little stronger, to match your high contrast.",
};

export function TryOn({
  report,
  data,
  glam,
}: {
  report: Report;
  data: TryOnData;
  /** Signature reports: how many glam photos are left, and a callback when one is made. */
  glam?: { remaining: number; onUsed: () => void };
}) {
  const keys = report.features?.keys;
  const [lookIndex, setLookIndex] = useState(0);
  const look = report.looks[lookIndex];
  const [liner, setLiner] = useState<LinerStyle>(defaultLiner(look, keys?.eyeShape));
  const [lip, setLip] = useState<"everyday" | "statement">(look.chart.lips === report.tryOn.statement.hex ? "statement" : "everyday");
  const [after, setAfter] = useState<string | null>(null);
  const [split, setSplit] = useState(50);
  const photo = useRef<HTMLImageElement | null>(null);

  const boxes = useMemo(
    () => ({
      eyes: fitAspect(boxAround(data.points, REGION.eyes, 0.06, 0.2), 2.2),
      lips: fitAspect(boxAround(data.points, REGION.lips, 0.3, 0.5), 1.6),
      cheek: fitAspect(boxAround(data.points, REGION.cheek, 0.05, 0.05), 1),
    }),
    [data.points],
  );

  function chooseLook(i: number) {
    setLookIndex(i);
    const l = report.looks[i];
    setLiner(defaultLiner(l, keys?.eyeShape));
    setLip(l.chart.lips === report.tryOn.statement.hex ? "statement" : "everyday");
  }

  // Paint the look whenever a choice changes.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!photo.current) {
        const img = new Image();
        img.src = data.photo;
        await img.decode();
        photo.current = img;
      }
      const img = photo.current;
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      paintLook(ctx, data.points, {
        lips: lip === "statement" ? report.tryOn.statement.hex : report.tryOn.everyday.hex,
        liner: report.tryOn.liner.hex,
        linerStyle: liner,
        lid: look.chart.lid,
        crease: look.chart.crease,
        blush: look.chart.blush,
        contour: look.chart.contour,
        highlight: look.chart.highlight,
        faceShape: report.faceShape.key,
        eyeShape: keys?.eyeShape,
        lipShape: keys?.lips,
        contrast: keys?.contrast,
        photoBlur: data.blur ?? 0,
      });
      if (!cancelled) setAfter(canvas.toDataURL("image/jpeg", 0.9));
    })().catch(() => {
      /* leave the last picture in place */
    });
    return () => {
      cancelled = true;
    };
  }, [data, look, liner, lip, report, keys]);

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
          body="Our AI makeup artist applies the whole look to your selfie, photo-real: skin, eyes, cheeks and lips together, in your shades. Your face stays your face."
          payload={{
            look: look.name,
            lips: lipShade,
            liner,
            linerShade: report.tryOn.liner,
            shades: look.shades.filter((x) => x.hex !== lipShade.hex).slice(0, 6),
            eyeShape: keys?.eyeShape,
          }}
          remaining={glam.remaining}
          onUsed={glam.onUsed}
        />
      )}

      <p className="mt-6 text-[14px] text-taupe">
        A digital preview made on your device. Real products look a little different on skin; use it to choose, then trust the mirror.
      </p>
    </div>
  );
}
