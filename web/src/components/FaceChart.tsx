import { useId } from "react";
import type { FaceShapeKey } from "@/lib/report-library";
import type { FaceChartPlan } from "@/lib/report";

/* A makeup artist's face chart: the face outline follows her face shape,
   and each zone is painted in the shade the look uses. Drawn on a 200×260 canvas. */

type Shape = { top: number; f: number; t: number; c: number; j: number; jawY: number; cw: number; chin: number };

const SHAPES: Record<FaceShapeKey, Shape> = {
  oval: { top: 18, f: 54, t: 58, c: 62, j: 46, jawY: 195, cw: 16, chin: 238 },
  round: { top: 20, f: 60, t: 64, c: 70, j: 58, jawY: 190, cw: 26, chin: 228 },
  square: { top: 18, f: 60, t: 62, c: 64, j: 62, jawY: 202, cw: 30, chin: 232 },
  heart: { top: 18, f: 64, t: 66, c: 62, j: 40, jawY: 195, cw: 9, chin: 238 },
  oblong: { top: 10, f: 50, t: 54, c: 56, j: 50, jawY: 212, cw: 20, chin: 252 },
  diamond: { top: 18, f: 44, t: 54, c: 68, j: 42, jawY: 196, cw: 9, chin: 238 },
};

/** Where blush sits for each face shape: centre (right side), size and tilt. */
const BLUSH: Record<FaceShapeKey, { dx: number; y: number; rx: number; ry: number; rot: number }> = {
  oval: { dx: 40, y: 146, rx: 15, ry: 8, rot: -16 },
  round: { dx: 44, y: 140, rx: 16, ry: 6.5, rot: -30 },
  square: { dx: 37, y: 150, rx: 12, ry: 10, rot: 0 },
  heart: { dx: 36, y: 154, rx: 13, ry: 8, rot: -8 },
  oblong: { dx: 38, y: 150, rx: 17, ry: 6.5, rot: 0 },
  diamond: { dx: 34, y: 150, rx: 13, ry: 8.5, rot: -10 },
};

/** Smooth closed path through points (Catmull-Rom to cubic Bézier). */
function smoothClosed(pts: [number, number][]) {
  const n = pts.length;
  const p = (i: number) => pts[(i + n) % n];
  let d = `M${p(0)[0].toFixed(1)} ${p(0)[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = p(i - 1);
    const [x1, y1] = p(i);
    const [x2, y2] = p(i + 1);
    const [x3, y3] = p(i + 2);
    const c1 = [x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6];
    const c2 = [x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  return `${d}Z`;
}

function outline(s: Shape) {
  const right: [number, number][] = [
    [100 + s.f * 0.62, s.top + 3],
    [100 + s.f, s.top + 26],
    [100 + s.t, 80],
    [100 + s.c, 125],
    [100 + s.j, s.jawY],
    [100 + s.cw, s.chin - 5],
  ];
  const left = right.map(([x, y]) => [200 - x, y] as [number, number]).reverse();
  return smoothClosed([[100, s.top], ...right, [100, s.chin], ...left]);
}

const INK = "#2B2420";
const SKIN = "#FAF7F2";

export function FaceChart({
  shape,
  plan,
  label,
  className = "",
}: {
  shape: FaceShapeKey;
  plan?: FaceChartPlan;
  label: string;
  className?: string;
}) {
  const s = SHAPES[shape];
  const b = BLUSH[shape];
  const id = `fc-${shape}-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;

  // Everything on one side of the face; drawn twice, the second time mirrored.
  const zones = plan && (
    <g filter={`url(#${id}-soft)`}>
      {plan.contour && (
        <>
          <ellipse cx={100 + s.c - 16} cy={160} rx={19} ry={4.5} transform={`rotate(-30 ${100 + s.c - 16} 160)`} fill={plan.contour} opacity="0.55" />
          {shape === "square" && <ellipse cx={100 + s.j - 6} cy={s.jawY} rx={8} ry={14} fill={plan.contour} opacity="0.45" />}
          {shape === "heart" && <ellipse cx={100 + s.f - 10} cy={46} rx={9} ry={14} fill={plan.contour} opacity="0.45" />}
          {shape === "oblong" && <ellipse cx={100} cy={s.top + 12} rx={28} ry={6} fill={plan.contour} opacity="0.35" />}
        </>
      )}
      {plan.blush && (
        <ellipse cx={100 + b.dx} cy={b.y} rx={b.rx} ry={b.ry} transform={`rotate(${b.rot} ${100 + b.dx} ${b.y})`} fill={plan.blush} opacity="0.6" />
      )}
      {plan.highlight && (
        <ellipse cx={100 + s.c - 24} cy={132} rx={10} ry={3.5} transform={`rotate(-20 ${100 + s.c - 24} 132)`} fill="#F1DEC0" opacity="0.95" />
      )}
      {plan.lid && <ellipse cx={125} cy={104} rx={14} ry={6.5} fill={plan.lid} opacity="0.7" />}
      {plan.crease && <path d="M110 105 Q125 94 141 104" stroke={plan.crease} strokeWidth="5" fill="none" opacity="0.55" />}
    </g>
  );

  const side = (
    <g>
      {/* Ear */}
      <path d={`M${100 + (s.t + s.c) / 2 - 1} 106 q9 1 8 13 q-1 10 -8 12`} fill="none" stroke={INK} strokeWidth="0.9" />
      {/* Brow */}
      <path d="M110 95 Q124 86 140 93" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
      {/* Eye */}
      <path d="M110 112 Q125 102 140 112 Q125 120 110 112Z" fill={SKIN} stroke={INK} strokeWidth="0.9" />
      <circle cx="125" cy="111.5" r="4.6" fill={INK} opacity="0.85" />
      <circle cx="126.4" cy="110.2" r="1.1" fill={SKIN} />
      {plan?.liner && (
        <path
          d={plan.wing ? "M110 112 Q125 102 140 112 L147 106" : "M110 112 Q125 102 140 112"}
          fill="none"
          stroke={plan.liner}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );

  return (
    <svg viewBox="0 0 200 260" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} className={`block h-auto w-full ${className}`}>
      <defs>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <clipPath id={`${id}-face`}>
          <path d={outline(s)} />
        </clipPath>
      </defs>
      <path d={outline(s)} fill={SKIN} />
      <g clipPath={`url(#${id}-face)`}>{zones}</g>
      <g clipPath={`url(#${id}-face)`} transform="translate(200 0) scale(-1 1)">
        {zones}
      </g>
      {side}
      <g transform="translate(200 0) scale(-1 1)">{side}</g>
      <path d={outline(s)} fill="none" stroke={INK} strokeWidth="1.1" />
      {/* Nose */}
      <path d="M97 120 Q96 138 93 147" fill="none" stroke={INK} strokeWidth="0.8" opacity="0.5" />
      <path d="M91 151 Q100 158 109 151" fill="none" stroke={INK} strokeWidth="0.9" strokeLinecap="round" />
      {/* Lips */}
      <path
        d="M82 183 Q90 175 96 177 Q100 179 104 177 Q110 175 118 183 Q100 196 82 183Z"
        fill={plan?.lips ?? SKIN}
        fillOpacity={plan ? 0.9 : 1}
        stroke={INK}
        strokeWidth="0.9"
      />
      <path d="M83 183 Q100 186 117 183" fill="none" stroke={INK} strokeWidth="0.8" />
    </svg>
  );
}
