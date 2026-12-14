"use client";

import { useState } from "react";
import type { MakeupLook, Report, Swatch } from "@/lib/report";
import { swatchStyle } from "@/lib/swatch-style";
import { useMakeovers } from "@/lib/use-makeovers";

// One look as a visual guide: her makeover photo, then each area of her face as a round close-up
// (cut from that same photo with her face points), with the shade and one line on how.

type Zone = { key: string; label: string; shade?: string; how: string; hex?: string; ids: number[]; pad: number };

// Face points (MediaPipe face mesh). The side shown is the one on the viewer's left.
const BROW = [70, 63, 105, 66, 107, 46, 53, 52, 65, 55];
const EYE = [33, 133, 159, 145, 246, 161, 160, 158, 157, 173, 7, 163, 144, 153, 154, 155];
const CHEEK = [50, 101, 118, 205, 36, 142, 203, 206];
const LIPS = [61, 291, 0, 17, 37, 267, 84, 314, 40, 270];
const GLOW = [117, 118, 119, 100, 111, 50];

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
      pad: 2.6,
    },
  ];
}

/** A round close-up of one area of her face, cut from her photo. Falls back to the shade's colour. */
function ZoneCircle({ src, points, zone, size }: { src?: string; points?: number[]; zone: Zone; size: number }) {
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const box = points && boxOf(points, zone.ids);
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
  return (
    <div>
      <p className="label-caps text-espresso">Focus areas</p>
      <ul className="mt-4 grid gap-4">
        {lookZones(look, contrast, sample).map((z) => (
          <li key={z.key} className="grid grid-cols-[64px_1fr] items-center gap-4">
            <ZoneCircle src={src} points={points} zone={z} size={64} />
            <div>
              <p className="label-caps text-gold-deep">{z.label}</p>
              {z.shade && <p className="mt-0.5 font-serif text-[19px] leading-snug">{z.shade}</p>}
              <p className="text-[15px] leading-snug text-espresso/80">{z.how}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
