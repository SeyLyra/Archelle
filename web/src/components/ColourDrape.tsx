import { useId } from "react";
import { swatchStyle } from "@/lib/swatch-style";
import type { Swatch } from "@/lib/report-library";

/**
 * A face to drape. A photo with face points (her try-on photo, 4:5) gets the fabric tucked right under her chin;
 * a photo without points or a card illustration uses a fixed, tuned placement.
 */
export type DrapeFace = { src: string; kind: "photo"; points?: number[] } | { src: string; kind: "art" };

/** Where the image sits in the 100×125 frame, and where the chin is. */
function layout(face: DrapeFace) {
  if (face.kind === "art") {
    // Card illustrations (2:3): zoom to head and shoulders.
    return { img: { x: -36, y: -14, w: 172, h: 258 }, chin: { x: 50, y: 84 }, jaw: 17 };
  }
  if (face.points && face.points.length >= 478 * 2) {
    const p = (i: number) => ({ x: face.points![i * 2] * 100, y: face.points![i * 2 + 1] * 125 });
    const chin = p(152);
    const jaw = Math.abs(p(397).x - p(172).x) / 2;
    return { img: { x: 0, y: 0, w: 100, h: 125 }, chin, jaw };
  }
  // A face crop without points: keep the face in the upper part of the frame.
  return { img: { x: 6, y: 2, w: 88, h: 98 }, chin: { x: 50, y: 98 }, jaw: 22 };
}

/** Her portrait with a colour draped across the shoulders, like the fabrics in a colour-analysis session. */
export function DrapePortrait({ hex, face, className = "" }: { hex: string; face: DrapeFace; className?: string }) {
  const id = useId().replace(/:/g, "");
  const { img, chin, jaw } = layout(face);
  const top = Math.min(chin.y + 2.5, 118); // the fabric's top edge sits just under the chin
  const w = Math.max(jaw * 1.15, 12); // how wide the gathered neckline is
  const drape = `M-10 ${top + 22} C 8 ${top + 12}, ${chin.x - w * 1.6} ${top + 3}, ${chin.x - w} ${top + 1}
    Q ${chin.x} ${top - 1.5}, ${chin.x + w} ${top + 1}
    C ${chin.x + w * 1.6} ${top + 3}, 92 ${top + 12}, 110 ${top + 22} V 135 H -10 Z`;
  const folds = [-0.9, -0.35, 0.3, 0.85].map((k) => {
    const x = chin.x + k * w * 1.9;
    return `M${x} ${top + 3 + Math.abs(k) * 6} C ${x + k * 6} ${top + 25}, ${x + k * 12} ${top + 40}, ${x + k * 18} 130`;
  });
  return (
    <div className={`relative aspect-[4/5] overflow-hidden rounded-card bg-cream ${className}`}>
      <svg viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-shade`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.28" />
            <stop offset="0.3" stopColor="#000" stopOpacity="0.04" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
            <stop offset="0.7" stopColor="#000" stopOpacity="0.04" />
            <stop offset="1" stopColor="#000" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id={`${id}-depth`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="1" stopColor="#000" stopOpacity="0.18" />
          </linearGradient>
          <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
          <clipPath id={`${id}-clip`}>
            <path d={drape} />
          </clipPath>
        </defs>
        <image href={face.src} x={img.x} y={img.y} width={img.w} height={img.h} preserveAspectRatio="xMidYMid slice" />
        {/* The fabric's shadow on her neck, then the fabric itself with soft folds and light. */}
        <path d={drape} fill="#000" opacity="0.3" filter={`url(#${id}-soft)`} transform="translate(0 -1.2)" />
        <path d={drape} fill={hex} />
        <g clipPath={`url(#${id}-clip)`}>
          <rect x="-10" y={top - 5} width="120" height="140" fill={`url(#${id}-shade)`} />
          <rect x="-10" y={top - 5} width="120" height="140" fill={`url(#${id}-depth)`} />
          {folds.map((d, i) => (
            <g key={i} filter={`url(#${id}-soft)`}>
              <path d={d} stroke="#000" strokeOpacity="0.16" strokeWidth="2.4" fill="none" />
              <path d={d} stroke="#fff" strokeOpacity="0.12" strokeWidth="1.2" fill="none" transform="translate(1.6 0)" />
            </g>
          ))}
          <path d={drape} fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="0.8" filter={`url(#${id}-soft)`} />
        </g>
      </svg>
    </div>
  );
}

function Mark({ good }: { good: boolean }) {
  return <span className={`label-caps shrink-0 ${good ? "text-gold-deep" : "text-taupe"}`}>{good ? "Lights you up" : "Dims you"}</span>;
}

function DrapeTile({ swatch, face, good }: { swatch: Swatch; face: DrapeFace; good: boolean }) {
  return (
    <li>
      <DrapePortrait hex={swatch.hex} face={face} />
      <p className="mt-2 flex items-center gap-2 text-[14px] leading-snug">
        <span className="size-3 shrink-0 rounded-full border border-espresso/10" style={swatchStyle(swatch.hex)} aria-hidden="true" />
        <span>{swatch.name}</span>
        <span className="sr-only">{good ? ", lights you up" : ", dims you"}</span>
      </p>
    </li>
  );
}

export function ColourDrape({ best, avoid, face, own }: { best: Swatch[]; avoid: Swatch[]; face: DrapeFace | null; own: boolean }) {
  if (!face) {
    return (
      <div className="mt-8 grid gap-6">
        {(
          [
            ["These light you up", best],
            ["These dim you", avoid],
          ] as const
        ).map(([label, list]) => (
          <div key={label}>
            <h3 className="label-caps text-gold-deep">{label}</h3>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
              {list.map((s) => (
                <li key={s.name} className="flex items-center gap-2 text-[15px]">
                  <span className="size-8 rounded-full border border-espresso/10" style={swatchStyle(s.hex)} aria-hidden="true" />
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  const [hero, ...restBest] = best;
  const [heroBad, ...restAvoid] = avoid;
  const pair: [Swatch | undefined, boolean][] = [
    [hero, true],
    [heroBad, false],
  ];
  return (
    <div className="mt-8 grid gap-10">
      {/* The clearest difference first: her best colour next to her worst. */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5" data-pdf-keep>
        {pair.map(([s, good]) =>
          s ? (
            <figure key={s.name}>
              <DrapePortrait hex={s.hex} face={face} />
              <figcaption className="mt-3 flex flex-col gap-1">
                <span className="font-serif text-[22px] font-medium leading-tight">{s.name}</span>
                <Mark good={good} />
              </figcaption>
            </figure>
          ) : null,
        )}
      </div>

      {restBest.length > 0 && (
        <div>
          <h3 className="label-caps text-gold-deep">More colours that light you up</h3>
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
            {restBest.map((s) => (
              <DrapeTile key={s.name} swatch={s} face={face} good />
            ))}
          </ul>
        </div>
      )}
      {restAvoid.length > 0 && (
        <div>
          <h3 className="label-caps text-espresso">More colours that dim you</h3>
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
            {restAvoid.map((s) => (
              <DrapeTile key={s.name} swatch={s} face={face} good={false} />
            ))}
          </ul>
        </div>
      )}
      <p className="text-[16px]">
        {own
          ? "Compare the two big photos. In your best colour, your skin looks clearer and your eyes brighter. In the other, shadows and redness show up more."
          : "In a personal report, this is your own photo. In your colours, skin looks clearer and eyes brighter; in the others, shadows and redness show up more."}
      </p>
    </div>
  );
}
