"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { boxAround, fitAspect, REGION } from "@/lib/makeup-render";
import { CONTRAST_WHY, EYE_WHY, LIP_WHY } from "@/lib/tryon-copy";
import { makeAiPhoto } from "@/lib/ai-make";
import { usePdfMode } from "@/lib/pdf-mode";
import type { TryOnData } from "@/lib/face-map";
import type { Report } from "@/lib/report";
import { defaultLip, defaultLiner } from "@/lib/tryon-image";
import { useMakeovers, type Makeover } from "@/lib/use-makeovers";

type TryOnProps = {
  report: Report;
  data: TryOnData;
  /** Her report's id (makeovers are kept in this browser under it), and a callback when one is made. */
  glam: { onUsed: () => void; reportId: string };
};

/** Her makeover in each look: made by itself as soon as the report opens. In the PDF copy, every look at once. */
export function TryOn(props: TryOnProps) {
  return usePdfMode() ? <TryOnPrint {...props} /> : <TryOnLive {...props} />;
}

/** Starts the three makeovers (once each; a failed one waits for "Try again"). */
export function useStartMakeovers(report: Report, photo: string, points: number[], glam?: { onUsed: () => void; reportId: string }) {
  const reportId = glam?.reportId;
  const onUsed = glam?.onUsed;
  useEffect(() => {
    if (!reportId || !onUsed) return;
    report.looks.forEach((l, i) =>
      makeAiPhoto({ reportId, kind: "glam", subject: l.name, photo, payload: glamPayload(report, i), align: points }).then((made) => made && onUsed()),
    );
  }, [reportId, onUsed, report, photo, points]);
}

function TryOnPrint({ report, data, glam }: TryOnProps) {
  const m = useMakeovers(glam.reportId);
  return (
    <div className="mt-8" data-pdf-pending={m.loaded ? undefined : ""}>
      {report.looks.map((look, i) => {
        const after = m.get(look.name).image;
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
              ].map(([label, src]) =>
                src ? (
                  <figure key={label}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- her own photo and makeover */}
                    <img src={src} alt={`${label}: ${look.name}`} className="aspect-[4/5] w-full rounded-chip object-cover" />
                    <figcaption className="mt-1 text-[13px] text-taupe">{label}</figcaption>
                  </figure>
                ) : null,
              )}
            </div>
            <Steps report={report} i={i} />
            {after && <CloseUps report={report} data={data} after={after} />}
          </div>
        );
      })}
    </div>
  );
}

function TryOnLive({ report, data, glam }: TryOnProps) {
  useStartMakeovers(report, data.photo, data.points, glam);
  return (
    <div className="mt-8 grid gap-14">
      {report.looks.map((look, i) => (
        <LookLive key={look.name} report={report} data={data} glam={glam} i={i} />
      ))}
    </div>
  );
}

/** One look, all on show: before and after, the steps, and close-ups. */
function LookLive({ report, data, glam, i }: TryOnProps & { i: number }) {
  const [split, setSplit] = useState(50);
  const look = report.looks[i];
  const m = useMakeovers(glam.reportId);
  const now = m.get(look.name);

  return (
    <article className={i ? "border-t border-line pt-14" : ""}>
      <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-start">
        <div>
          <BeforeAfter before={data.photo} now={now} name={look.name} split={split} onSplit={setSplit} />
          {now.error && (
            <div className="mt-4 rounded-card bg-cream p-4 text-[15px]" role="alert">
              <p>{now.error}</p>
              <button
                type="button"
                className="mt-3 min-h-[44px] rounded-card bg-gold px-5 font-medium text-espresso"
                onClick={() =>
                  makeAiPhoto({
                    reportId: glam.reportId,
                    kind: "glam",
                    subject: look.name,
                    photo: data.photo,
                    payload: glamPayload(report, i),
                    retry: true,
                    align: data.points,
                  }).then((made) => made && glam.onUsed())
                }
              >
                Try again
              </button>
            </div>
          )}
        </div>
        <div>
          <p className="label-caps text-gold-deep">
            Look {i + 1} · {look.time}
          </p>
          <h3 className="mt-1 font-serif text-[30px] font-medium leading-tight">{look.name}</h3>
          <p className="mt-1 text-[15px] text-taupe">{look.occasion}</p>
          <Steps report={report} i={i} />
          {now.image && (
            <a
              href={now.image}
              download={`archelle-${look.name.toLowerCase().replace(/[^a-z]+/g, "-")}.jpg`}
              className="mt-6 inline-flex min-h-[48px] items-center rounded-card border border-espresso/20 px-6 text-[16px] font-medium hover:border-espresso"
            >
              Save photo
            </a>
          )}
          {i === report.looks.length - 1 && (
            <p className="mt-4 text-[14px] text-taupe">
              Real products look a little different on skin; use it to choose, then trust the mirror.
            </p>
          )}
        </div>
      </div>
      {now.image && <CloseUps report={report} data={data} after={now.image} />}
    </article>
  );
}

type Box = { x: number; y: number; w: number; h: number };

/** One area of a photo, scaled to fill the frame. Her makeover is shaped onto her own face points, so both line up. */
function Crop({ src, box, label }: { src: string; box: Box; label: string }) {
  return (
    <div className="relative overflow-hidden rounded-chip bg-cream" style={{ aspectRatio: `${box.w * 4} / ${box.h * 5}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- her own photo and makeover */}
      <img
        src={src}
        alt={label}
        className="absolute max-w-none"
        style={{ width: `${100 / box.w}%`, left: `${(-box.x / box.w) * 100}%`, top: `${(-box.y / box.h) * 100}%` }}
      />
    </div>
  );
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

/** Close-ups of her eyes, lips and cheeks, before and after, with why each choice suits her. */
function CloseUps({ report, data, after }: { report: Report; data: TryOnData; after: string }) {
  const boxes = useCloseUps(data);
  const keys = report.features?.keys;
  const eyes = report.features?.readings.find((r) => r.label === "Eyes")?.result;
  const lips = report.features?.readings.find((r) => r.label === "Lips")?.result;
  const parts: [string, string, Box, string | undefined][] = [
    ["Your eyes", eyes ? `Shaped for ${eyes.toLowerCase()} eyes` : "Your eyes", boxes.eyes, keys && EYE_WHY[keys.eyeShape]],
    ["Your lips", lips ? `Lined for ${lips.toLowerCase()} lips` : "Your lips", boxes.lips, keys && LIP_WHY[keys.lips]],
    ["Your cheeks", "Colour placed for your face", boxes.cheek, keys && CONTRAST_WHY[keys.contrast]],
  ];
  return (
    <div className="mt-10 grid gap-5 md:grid-cols-3">
      {parts.map(([eyebrow, title, box, why]) => (
        <div key={eyebrow} className="rounded-card border border-line p-5" data-pdf-keep>
          <p className="label-caps text-gold-deep">{eyebrow}</p>
          <h3 className="mt-1 font-serif text-[22px] font-medium leading-tight">{title}</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <figure>
              <Crop src={data.photo} box={box} label={`${eyebrow}, before`} />
              <figcaption className="mt-1 text-[13px] text-taupe">Before</figcaption>
            </figure>
            <figure>
              <Crop src={after} box={box} label={`${eyebrow}, after`} />
              <figcaption className="mt-1 text-[13px] text-taupe">After</figcaption>
            </figure>
          </div>
          {why && <p className="mt-3 text-[15px]">{why}</p>}
        </div>
      ))}
    </div>
  );
}

function BeforeAfter({ before, now, name, split, onSplit }: { before: string; now: Makeover; name: string; split: number; onSplit: (n: number) => void }) {
  if (!now.image) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-card border border-line bg-cream">
        {/* eslint-disable-next-line @next/next/no-img-element -- her own photo */}
        <img src={before} alt="" className={`size-full object-cover ${now.making ? "scale-105 opacity-60 blur-[3px]" : ""}`} />
        {now.making && (
          <div className="absolute inset-0 flex items-center justify-center" role="status">
            <p className="rounded-chip bg-ivory px-4 py-2 text-[15px] shadow-soft">Doing your makeup… about a minute</p>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-card border border-line bg-cream">
      {/* eslint-disable-next-line @next/next/no-img-element -- her makeover */}
      <img src={now.image} alt={`You wearing ${name}`} className="absolute inset-0 size-full object-cover" />
      {/* eslint-disable-next-line @next/next/no-img-element -- her own photo */}
      <img
        src={before}
        alt="You before"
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
        onChange={(e) => onSplit(Number(e.target.value))}
        aria-label="Compare before and after"
        className="absolute inset-0 size-full cursor-ew-resize opacity-0"
      />
      <ZoomButton before={before} after={now.image} name={name} />
    </div>
  );
}

/** A button on the photo that opens it full screen; tap the photo there to zoom in closer. */
function ZoomButton({ before, after, name }: { before: string; after: string; name: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [which, setWhich] = useState<"after" | "before">("after");
  const [close, setClose] = useState(false);
  const shut = () => {
    ref.current?.close();
    setClose(false);
  };
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setWhich("after");
          ref.current?.showModal();
        }}
        className="absolute right-3 bottom-3 z-10 flex min-h-[44px] items-center gap-2 rounded-chip bg-ivory/90 px-3 text-[15px] text-espresso shadow-soft hover:bg-ivory"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5" strokeLinecap="round" />
        </svg>
        Zoom
      </button>
      <dialog
        ref={ref}
        aria-label={`${name}, full size`}
        onClose={() => setClose(false)}
        onClick={(e) => e.target === e.currentTarget && shut()}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-espresso/95 p-0 text-ivory backdrop:bg-espresso/60"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 p-3">
            {(["before", "after"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={which === k}
                onClick={() => setWhich(k)}
                className={`label-caps min-h-[44px] rounded-chip px-4 ${which === k ? "bg-ivory text-espresso" : "border border-ivory/40 text-ivory"}`}
              >
                {k === "after" ? "After" : "Before"}
              </button>
            ))}
            <button type="button" onClick={shut} className="ml-auto min-h-[44px] rounded-chip border border-ivory/40 px-4 text-[15px]">
              Close
            </button>
          </div>
          <div
            className="min-h-0 flex-1 overflow-auto"
            onClick={(e) => {
              const box = e.currentTarget;
              const img = box.querySelector("img");
              if (close || !img) return setClose(false);
              // Zoom in on the spot she tapped.
              const r = img.getBoundingClientRect();
              const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
              const fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
              setClose(true);
              requestAnimationFrame(() => {
                box.scrollLeft = fx * box.scrollWidth - box.clientWidth / 2;
                box.scrollTop = fy * box.scrollHeight - box.clientHeight / 2;
              });
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- her photo, full size */}
            <img
              src={which === "after" ? after : before}
              alt={which === "after" ? `You wearing ${name}` : "You before"}
              className={close ? "w-[250%] max-w-none cursor-zoom-out" : "mx-auto h-full w-full cursor-zoom-in object-contain"}
            />
          </div>
          <p className="p-3 text-center text-[14px] text-ivory/70">Tap the photo to zoom in or out</p>
        </div>
      </dialog>
    </>
  );
}

const LINER_TEXT = { wing: "A soft winged liner", line: "A clean line along the lashes", smudge: "A smoked, smudged liner", none: "A fine tightline" };
const LASH_TEXT = ["Curled lashes and mascara", "Fluttery lashes with a few individual lashes", "Soft, wispy false lashes"];

/** What was done in a look, step by step: so she can recreate it. */
function Steps({ report, i }: { report: Report; i: number }) {
  const look = report.looks[i];
  const keys = report.features?.keys;
  const lip = defaultLip(report, look) === "statement" ? report.tryOn.statement : report.tryOn.everyday;
  const hair = report.hairstyles.length ? report.hairstyles[i % report.hairstyles.length] : null;
  const named = (hex?: string) => look.shades.find((s) => s.hex === hex)?.name.toLowerCase();
  const rows: [string, string][] = [
    ["Skin", "Concealer and a light foundation in your exact shade, for an even, glowing base"],
    ["Brows", "Brushed up and softly filled, keeping your shape"],
    ["Eyes", `${LINER_TEXT[defaultLiner(look, keys?.eyeShape)]} in ${report.tryOn.liner.name.toLowerCase()}${named(look.chart.lid) ? `, ${named(look.chart.lid)} on the lids` : ""}`],
    ["Lashes", LASH_TEXT[Math.min(i, 2)]],
    ["Cheeks", named(look.chart.blush) ? `${named(look.chart.blush)} blush${look.chart.contour ? ", with a soft contour" : ""}` : "A soft flush"],
    ...(i >= 1
      ? [["Nose", i >= 2 ? "Defined contour down the sides, highlight on the bridge and tip" : "Soft contour down the sides, highlight on the bridge and tip"] as [string, string]]
      : []),
    ["Lips", lip.name],
    ...(hair ? [["Hair", hair.name] as [string, string]] : []),
  ];
  return (
    <dl className="mt-5 grid gap-2.5 text-[15px]">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[72px_1fr] gap-3">
          <dt className="label-caps pt-0.5 text-taupe">{k}</dt>
          <dd>{v.charAt(0).toUpperCase() + v.slice(1)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Where each shade of a look goes, so the AI puts one colour per spot instead of guessing. */
function placementFor(look: Report["looks"][number]) {
  const named = (hex?: string) => (hex ? look.shades.find((x) => x.hex === hex) ?? { name: "Soft", hex } : undefined);
  const c = look.chart;
  return { blush: named(c.blush), contour: named(c.contour), lid: named(c.lid), crease: named(c.crease), highlight: c.highlight };
}

/** What the makeover of a look asks for: its lip, liner and colours, adapted to her eyes, plus a hairstyle from her report. */
export function glamPayload(report: Report, i: number) {
  const look = report.looks[i];
  const keys = report.features?.keys;
  const hair = report.hairstyles.length ? report.hairstyles[i % report.hairstyles.length] : null;
  return {
    look: look.name,
    lips: defaultLip(report, look) === "statement" ? report.tryOn.statement : report.tryOn.everyday,
    liner: defaultLiner(look, keys?.eyeShape),
    linerShade: report.tryOn.liner,
    step: i + 1,
    placement: placementFor(look),
    eyeShape: keys?.eyeShape,
    ...(hair ? { hair: { name: hair.name, how: hair.askYourStylist } } : {}),
  };
}
