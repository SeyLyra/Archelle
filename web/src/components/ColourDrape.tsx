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
    return { img: { x: -36, y: -14, w: 172, h: 258 }, chin: { x: 50, y: 84 }, jaw: 17, p: undefined };
  }
  if (face.points && face.points.length >= 478 * 2) {
    const p = (i: number) => ({ x: face.points![i * 2] * 100, y: face.points![i * 2 + 1] * 125 });
    const chin = p(152);
    const jaw = Math.abs(p(397).x - p(172).x) / 2;
    return { img: { x: 0, y: 0, w: 100, h: 125 }, chin, jaw, p };
  }
  // A face crop without points: keep the face in the upper part of the frame.
  return { img: { x: 6, y: 2, w: 88, h: 98 }, chin: { x: 50, y: 98 }, jaw: 22, p: undefined };
}

/** Her portrait with a colour draped across the shoulders, like the fabrics in a colour-analysis session. */
const JAW = [172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397];

export function DrapePortrait({ hex, face, marks, className = "" }: { hex: string; face: DrapeFace; marks?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  const { img, chin, jaw, p } = layout(face);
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
        {/* Light bouncing off the fabric: its colour lifts onto the chin, jaw and lower cheeks, strongest close to it. */}
        <radialGradient id={`${id}-bounce`} cx="0.5" cy="1" r="1">
          <stop offset="0" stopColor={hex} stopOpacity="0.75" />
          <stop offset="0.45" stopColor={hex} stopOpacity="0.3" />
          <stop offset="1" stopColor={hex} stopOpacity="0" />
        </radialGradient>
        <ellipse
          cx={chin.x}
          cy={top}
          rx={jaw * 1.5}
          ry={jaw * 1.35}
          fill={`url(#${id}-bounce)`}
          style={{ mixBlendMode: "soft-light" }}
        />
        <ellipse cx={chin.x} cy={top} rx={jaw * 1.1} ry={jaw * 0.45} fill={hex} opacity="0.16" filter={`url(#${id}-soft)`} />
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
        {marks && p && (
          <g fill="none" stroke="#FAF7F2" strokeWidth="0.45" strokeDasharray="1.2 1">
            {/* 1: under the eyes */}
            {[145, 374].map((n) => (
              <ellipse key={n} cx={p(n).x} cy={p(n).y + 2.6} rx={Math.max(4, jaw * 0.3)} ry={1.8} />
            ))}
            {/* 2: along the jaw */}
            <path d={JAW.map((n, i) => `${i ? "L" : "M"}${p(n).x} ${p(n).y}`).join(" ")} />
            {(
              [
                ["1", p(145).x - Math.max(4, jaw * 0.3) - 3.5, p(145).y + 2.6],
                ["2", p(172).x - 4, p(172).y],
              ] as const
            ).map(([t, x, y]) => (
              <g key={t} stroke="none">
                <circle cx={x} cy={y} r="2.6" fill="#FAF7F2" />
                <text x={x} y={y + 1.25} textAnchor="middle" fontSize="3.4" fill="#2B2420" fontFamily="sans-serif">
                  {t}
                </text>
              </g>
            ))}
          </g>
        )}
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

/** What to look for in each spot, by undertone: in her best colour, then in her worst. */
const LOOK_FOR: Record<string, [string, string, string][]> = {
  cool: [
    ["Under your eyes", "the skin looks lighter and smoother", "warm, yellow-based colour bounces into the shadows, so circles look deeper"],
    ["Along your jaw", "skin, jaw and neck read as one even tone", "a sallow, yellowish cast gathers and the jawline looks heavier"],
  ],
  warm: [
    ["Under your eyes", "the skin looks bright and rested", "cool, icy colour turns the shadows grey or purple"],
    ["Along your jaw", "warmth evens out skin, jaw and neck", "skin looks ashy and redness around the chin stands out"],
  ],
  olive: [
    ["Under your eyes", "the skin looks clear and even", "the green in your skin shows more, so shadows look greyer"],
    ["Along your jaw", "skin looks warm and healthy", "skin can look sallow or grey along the jaw and neck"],
  ],
  neutral: [
    ["Under your eyes", "the skin looks smooth and rested", "the colour's strength casts shadows that weren't there"],
    ["Along your jaw", "skin and neck blend softly", "the colour pulls focus to the jaw and any redness"],
  ],
};

export function ColourDrape({
  best,
  avoid,
  face,
  own,
  undertone = "neutral",
}: {
  best: Swatch[];
  avoid: Swatch[];
  face: DrapeFace | null;
  own: boolean;
  undertone?: string;
}) {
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
              <DrapePortrait hex={s.hex} face={face} marks />
              <figcaption className="mt-3 flex flex-col gap-1">
                <span className="font-serif text-[22px] font-medium leading-tight">{s.name}</span>
                <Mark good={good} />
              </figcaption>
            </figure>
          ) : null,
        )}
      </div>

      {hero && heroBad && (
        <div className="rounded-card border border-line bg-cream p-5 sm:p-6" data-pdf-keep>
          <h3 className="label-caps text-espresso">What to look at</h3>
          <ol className="mt-3 grid gap-3 text-[16px]">
            {(LOOK_FOR[undertone] ?? LOOK_FOR.neutral).map(([spot, good, bad], i) => (
              <li key={spot} className="grid grid-cols-[28px_1fr]">
                <span className="flex size-6 items-center justify-center rounded-full border border-gold text-[13px] text-gold-deep" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <strong className="font-medium">{spot}.</strong> In {hero.name.toLowerCase()}, {good}; in {heroBad.name.toLowerCase()}, {bad}.
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[14px] text-taupe">
            Here the fabric&apos;s colour is reflected onto {own ? "your" : "her"} chin and jaw, the way real fabric bounces light. In a
            mirror, the difference is clearest in these two spots.
          </p>
        </div>
      )}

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
          ? "Hold real fabric or clothes in these colours under your chin, in daylight, to see it for yourself."
          : "In a personal report, this is your own photo. In your colours, skin looks clearer and eyes brighter; in the others, shadows and redness show up more."}
      </p>
    </div>
  );
}
