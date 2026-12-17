"use client";

import { useState } from "react";
import type { FaceArea, MakeupLook, Report, Swatch } from "@/lib/report";
import { swatchStyle } from "@/lib/swatch-style";
import { useMakeovers } from "@/lib/use-makeovers";

// One look as a visual guide: her makeover photo, then each area of her face as a round close-up
// (cut from that same photo with her face points), with the shade and one line on how.

type Zone = { key: string; label: string; shade?: string; how: string; hex?: string; ids: number[]; pad: number; mirror?: number[] };

// Face points (MediaPipe face mesh). The side shown is the one on the viewer's left.
const BROW = [70, 63, 105, 66, 107, 46, 53, 52, 65, 55];
const EYE = [33, 133, 159, 145, 246, 161, 160, 158, 157, 173, 7, 163, 144, 153, 154, 155];
const CHEEK = [50, 101, 118, 205, 36, 142, 203, 206];
const LIPS = [61, 291, 0, 17, 37, 267, 84, 314, 40, 270];
const GLOW = [117, 118, 119, 100, 111, 50];
// The same cheek points on her other side: the close-up uses whichever cheek faces the camera more.
const CHEEK_R = [280, 330, 347, 425, 266, 371, 423, 426];
const GLOW_R = [346, 347, 348, 329, 340, 280];
const FACE = [10, 152, 234, 454, 109, 338, 172, 397];

const FACE_ZONE: Zone = { key: "face", label: "Face", how: "", ids: FACE, pad: 1.08 };

const BROW_SHADE = ["Soft and feathery", "Softly defined", "Crisp and defined"];
const LINER_HOW = { wing: "with a soft wing", line: "along the lashes", tight: "pressed into the lash roots" };

export function lookZones(look: MakeupLook, contrast: Report["contrast"], sample = false): Zone[] {
  const byHex = (hex?: string) => (hex ? look.shades.find((s) => s.hex === hex) : undefined);
  const name = (s?: Swatch) => s?.name;
  const c = look.chart;
  const lid = byHex(c.lid);
  const liner = byHex(c.liner ?? c.tightline);
  const blush = byHex(c.blush);
  const contour = byHex(c.contour);
  const lips = byHex(c.lips);
  const linerHow = c.liner ? (c.wing ? LINER_HOW.wing : LINER_HOW.line) : LINER_HOW.tight;
  const rule = (area: string) => contrast?.rules.find((r) => r.area === area)?.how;
  return [
    {
      key: "brows",
      label: "Brows",
      shade: contrast ? BROW_SHADE[contrast.level] : "Brushed up",
      how: `Brushed up, gaps filled with light strokes in a shade matched to ${sample ? "her" : "your"} hair.`,
      hex: c.liner ?? c.tightline,
      ids: BROW,
      pad: 1.5,
    },
    {
      key: "eyes",
      label: "Eyes",
      shade: [name(lid), liner && `${name(liner)} liner`].filter(Boolean).join(" · ") || undefined,
      how: `${lid ? "Colour on the lids, blended softly. " : ""}Liner ${linerHow}.`,
      hex: c.lid ?? c.liner ?? c.tightline,
      ids: EYE,
      pad: 1.7,
    },
    {
      key: "cheeks",
      label: "Cheeks",
      shade: [name(blush), contour && `${name(contour)} contour`].filter(Boolean).join(" · ") || undefined,
      how: contour ? "Blush on the apples, blended up; contour just under the cheekbones." : "On the apples, blended up towards the temples.",
      hex: c.blush ?? c.contour,
      ids: CHEEK,
      mirror: CHEEK_R,
      pad: 1.6,
    },
    {
      key: "lips",
      label: "Lips",
      shade: name(lips),
      how: rule("Lips") ?? "Defined along your natural lip line.",
      hex: c.lips,
      ids: LIPS,
      pad: 1.45,
    },
    {
      key: "glow",
      label: "Glow",
      shade: c.highlight ? "Soft highlight" : "Satin skin",
      how: c.highlight ? "A touch on the tops of the cheekbones only." : "Even, fresh skin with no shine.",
      hex: "#F1DEC0",
      ids: GLOW,
      mirror: GLOW_R,
      pad: 2.6,
    },
  ];
}

/** A round close-up of one area of her face, cut from her photo. Falls back to the shade's colour. */
export function ZoneCircle({ src, points, zone, size }: { src?: string; points?: number[]; zone: Zone; size: number }) {
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const box = points && widerBox(points, zone);
  if (!src || !box) {
    return (
      <span
        className="block shrink-0 rounded-full border border-espresso/10"
        style={{ width: size, height: size, ...(zone.hex ? swatchStyle(zone.hex) : {}) }}
        aria-hidden="true"
      />
    );
  }
  let style: React.CSSProperties = { opacity: 0 };
  if (dims) {
    const cx = ((box.x0 + box.x1) / 2) * dims.w;
    const cy = ((box.y0 + box.y1) / 2) * dims.h;
    const side = Math.max((box.x1 - box.x0) * dims.w, (box.y1 - box.y0) * dims.h) * zone.pad;
    const scale = size / side;
    style = { width: dims.w * scale, height: dims.h * scale, left: size / 2 - cx * scale, top: size / 2 - cy * scale, maxWidth: "none" };
  }
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-full border border-line bg-ivory" style={{ width: size, height: size }} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- her own photo, kept in her browser */}
      <img src={src} alt="" className="absolute" style={style} onLoad={(e) => setDims({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
    </span>
  );
}

const STEP_AREAS: [RegExp, string][] = [
  [/\bfeature\b|\bskin\b|tint|foundation|concealer|powder|spf|primer/i, "face"],
  [/brow/i, "brows"],
  [/\blips?\b|gloss|lipstick/i, "lips"],
  [/cheek|blush|contour|bronz|flush|apples/i, "cheeks"],
  [/\blids?\b|shadow|crease|lash|liner|tightline|mascara|wing|\beyes?\b/i, "eyes"],
  [/highlight|glow|shine/i, "glow"],
];

/** Which close-up fits a step: the area the step works on, or her whole face. */
export function stepZone(step: string, zones: Zone[]): Zone {
  const key = STEP_AREAS.find(([re]) => re.test(step))?.[1];
  return zones.find((z) => z.key === key) ?? FACE_ZONE;
}

/** The numbered steps of a look, each beside a close-up of the area it works on. */
export function LookSteps({
  look,
  contrast,
  photo,
  points,
  reportId,
  sample,
}: {
  look: MakeupLook;
  contrast: Report["contrast"];
  photo?: string;
  points?: number[];
  reportId?: string;
  sample?: boolean;
}) {
  const m = useMakeovers(reportId);
  const src = (reportId ? m.get(look.name).image : undefined) ?? photo;
  const zones = lookZones(look, contrast, sample);
  const pics = Boolean(src && points);
  return (
    <ol className={`grid ${pics ? "gap-4" : "gap-3"}`}>
      {look.steps.map((step, k) =>
        pics ? (
          <li key={k} className="grid grid-cols-[56px_1fr] items-center gap-4 text-[16px]">
            <span className="relative">
              <ZoneCircle src={src} points={points} zone={stepZone(step, zones)} size={56} />
              <span
                className="absolute -left-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-espresso font-serif text-[13px] text-cream"
                aria-hidden="true"
              >
                {k + 1}
              </span>
            </span>
            <span>{step}</span>
          </li>
        ) : (
          <li key={k} className="grid grid-cols-[28px_1fr] text-[16px]">
            <span className="font-serif text-[18px] leading-[1.4] text-gold-deep" aria-hidden="true">
              {k + 1}
            </span>
            <span>{step}</span>
          </li>
        ),
      )}
    </ol>
  );
}

const AREAS: Record<FaceArea, Zone> = {
  eyes: { key: "eyes", label: "", how: "", ids: EYE, pad: 1.7 },
  "both-eyes": { key: "both-eyes", label: "", how: "", ids: [33, 133, 362, 263, 159, 386, 145, 374, 6], pad: 1.2 },
  brows: { key: "brows", label: "", how: "", ids: BROW, pad: 1.5 },
  cheeks: { key: "cheeks", label: "", how: "", ids: [...CHEEK, 116, 123, 117], mirror: [...CHEEK_R, 345, 352, 346], pad: 1.7 },
  lips: { key: "lips", label: "", how: "", ids: LIPS, pad: 1.45 },
  jaw: { key: "jaw", label: "", how: "", ids: [172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397, 17], pad: 1.15 },
  nose: { key: "nose", label: "", how: "", ids: [6, 197, 195, 5, 4, 1, 19, 94, 2, 98, 327, 129, 358, 48, 278], pad: 1.35 },
  face: FACE_ZONE,
  skin: { ...FACE_ZONE, key: "skin", pad: 1.3 },
};

/** A round close-up of one area of her own (bare) photo; nothing without a photo. */
export function FaceCrop({ src, points, area, size }: { src?: string; points?: number[]; area: FaceArea; size: number }) {
  if (!src || !points) return null;
  return <ZoneCircle src={src} points={points} zone={AREAS[area]} size={size} />;
}

function widerBox(points: number[], zone: Zone) {
  const a = boxOf(points, zone.ids);
  const b = zone.mirror && boxOf(points, zone.mirror);
  if (!a || !b) return a ?? b ?? null;
  return b.x1 - b.x0 > a.x1 - a.x0 ? b : a;
}

function boxOf(points: number[], ids: number[]) {
  const xs = ids.map((i) => points[i * 2]).filter((v) => typeof v === "number");
  const ys = ids.map((i) => points[i * 2 + 1]).filter((v) => typeof v === "number");
  if (!xs.length || !ys.length) return null;
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

/** The focus-area list for one look. With her photo: close-ups of her own face; without: the shades. */
export function LookGuide({
  look,
  contrast,
  photo,
  points,
  reportId,
  sample,
}: {
  sample?: boolean;
  look: MakeupLook;
  contrast: Report["contrast"];
  photo?: string;
  points?: number[];
  reportId?: string;
}) {
  const m = useMakeovers(reportId);
  const made = reportId ? m.get(look.name).image : undefined;
  const src = made ?? photo;
  const pics = Boolean(src && points);
  return (
    <div>
      <p className="label-caps text-espresso">Focus areas</p>
      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-5 sm:gap-x-3">
        {lookZones(look, contrast, sample).map((z) => (
          <li key={z.key} className="flex flex-col items-center text-center">
            <ZoneCircle src={src} points={points} zone={z} size={pics ? 104 : 72} />
            <p className="label-caps mt-3 text-gold-deep">{z.label}</p>
            {z.shade && <p className="mt-1 font-serif text-[18px] leading-snug">{z.shade}</p>}
            <p className="mt-1 text-[15px] leading-snug text-espresso/80">{z.how}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
