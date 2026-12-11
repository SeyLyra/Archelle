import type { ReactNode } from "react";
import { ARCHETYPES, type Archetype } from "@/lib/archetypes";

/* Tarot-style character cards: gold line art on espresso. Each symbol is drawn in a 120×120 box. */

const GOLD = "#B8976A";
const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

function Sparkle({ x, y, s, o = 1 }: { x: number; y: number; s: number; o?: number }) {
  return (
    <path
      d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`}
      fill={GOLD}
      opacity={o}
    />
  );
}

/** Petals around a centre, as thin ellipses. */
function Bloom({ cx, cy, r, n = 8 }: { cx: number; cy: number; r: number; n?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, k) => (
        <ellipse key={k} cx={cx} cy={cy - r} rx={r * 0.32} ry={r * 0.62} transform={`rotate(${(360 / n) * k} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.3} fill={GOLD} />
    </g>
  );
}

/** One side of a laurel wreath: a stem on a circle, with leaves pairs angled up it. */
function LaurelBranch({ flip }: { flip?: boolean }) {
  const cx = 60, cy = 64, r = 40;
  const pt = (a: number, rr = r) => [cx + rr * Math.cos(a), cy - rr * Math.sin(a)] as const;
  const a0 = Math.PI * 1.42; // bottom
  const a1 = Math.PI * 0.6; // top
  const [sx, sy] = pt(a0);
  const [ex, ey] = pt(a1);
  const leaves = Array.from({ length: 7 }, (_, i) => {
    const a = a0 - ((a0 - a1) * (i + 0.5)) / 7;
    const radial = (Math.atan2(-Math.sin(a), Math.cos(a)) * 180) / Math.PI;
    return [
      { p: pt(a, r + 6), rot: radial + 90 - 35 },
      { p: pt(a, r - 6), rot: radial + 90 + 35 },
    ];
  }).flat();
  return (
    <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
      <path d={`M${sx} ${sy} A${r} ${r} 0 0 1 ${ex} ${ey}`} />
      {leaves.map(({ p: [x, y], rot }, i) => (
        <ellipse key={i} cx={x} cy={y} rx="2.4" ry="6" fill={GOLD} stroke="none" transform={`rotate(${rot} ${x} ${y})`} />
      ))}
    </g>
  );
}

const SYMBOLS: Record<string, ReactNode> = {
  // I · The Dreamer: a rose under a small crescent
  "porcelain-rose": (
    <g>
      <path d="M42 44 Q50 28 60 35 Q70 28 78 44" />
      <path d="M42 44 Q42 64 60 64 Q78 64 78 44" />
      <path d="M53 45 Q53 38 60 38 Q67 38 67 45 Q67 52 60 52 Q55 52 55 47 Q55 43 60 43" />
      <path d="M47 50 Q52 58 60 58 Q68 58 73 50" />
      <path d="M60 64 Q57 86 60 110" />
      <path d="M59 82 Q47 74 40 82 Q48 90 59 85Z" />
      <path d="M60 95 Q72 87 80 94 Q72 101 60 98Z" />
      <path d="M92 14 A10 10 0 1 0 100 30 A8 8 0 1 1 92 14Z" fill={GOLD} stroke="none" />
    </g>
  ),
  // II · The Muse: a lyre
  "silk-muse": (
    <g>
      <path d="M40 30 Q28 62 46 90 L74 90 Q92 62 80 30" />
      <path d="M40 30 Q34 24 40 18 Q46 16 46 22" />
      <path d="M80 30 Q86 24 80 18 Q74 16 74 22" />
      <path d="M38 42 L82 42" />
      <path d="M52 42 L52 90 M60 42 L60 90 M68 42 L68 90" strokeWidth="0.9" />
      <path d="M50 90 L50 100 L70 100 L70 90" />
      <circle cx="60" cy="66" r="2" fill={GOLD} />
    </g>
  ),
  // III · The Siren: a pearl in an open shell above the waves
  "velvet-siren": (
    <g>
      <path d="M28 64 Q60 14 92 64Z" />
      <path d="M60 64 L40 44 M60 64 L49 35 M60 64 L60 32 M60 64 L71 35 M60 64 L80 44" strokeWidth="0.9" />
      <path d="M28 74 Q60 98 92 74Z" />
      <circle cx="60" cy="69" r="6.5" fill={GOLD} />
      <path d="M18 108 q7 -6 14 0 t14 0 t14 0 t14 0 t14 0 t14 0" />
    </g>
  ),
  // IV · The Princess: a tiara
  "pearl-ingenue": (
    <g>
      <path d="M28 82 Q60 94 92 82" />
      <path d="M30 74 L38 56 L46 68 L60 40 L74 68 L82 56 L90 74" />
      <path d="M30 74 Q60 86 90 74" />
      <path d="M28 82 L30 74 M92 82 L90 74" />
      <circle cx="60" cy="34" r="4.5" fill={GOLD} />
      <circle cx="38" cy="51" r="2.6" fill={GOLD} />
      <circle cx="82" cy="51" r="2.6" fill={GOLD} />
      <circle cx="60" cy="70" r="4" />
      <circle cx="46" cy="77" r="1.6" fill={GOLD} />
      <circle cx="74" cy="77" r="1.6" fill={GOLD} />
    </g>
  ),
  // V · The Heiress: a champagne coupe with rising bubbles
  "champagne-classic": (
    <g>
      <path d="M30 46 L90 46 Q88 66 60 68 Q32 66 30 46Z" />
      <path d="M34 52 L86 52" strokeWidth="0.9" />
      <path d="M60 68 L60 98" />
      <path d="M44 104 Q60 96 76 104Z" />
      <circle cx="54" cy="36" r="2.2" />
      <circle cx="64" cy="27" r="1.8" />
      <circle cx="57" cy="17" r="1.4" />
      <circle cx="70" cy="38" r="1.6" />
    </g>
  ),
  // VI · The Queen: a crown
  "noir-icon": (
    <g>
      <path d="M30 84 L25 42 L44 62 L60 30 L76 62 L95 42 L90 84Z" />
      <path d="M30 84 L31 95 L89 95 L90 84" />
      <circle cx="25" cy="39" r="3.2" fill={GOLD} />
      <circle cx="60" cy="26" r="4" fill={GOLD} />
      <circle cx="95" cy="39" r="3.2" fill={GOLD} />
      <path d="M60 84.5 l4.5 5 -4.5 5 -4.5 -5Z" fill={GOLD} />
      <circle cx="43" cy="89.5" r="1.8" fill={GOLD} />
      <circle cx="77" cy="89.5" r="1.8" fill={GOLD} />
    </g>
  ),
  // VII · The Wildflower: a sprig of wild blooms
  "morning-dew": (
    <g>
      <path d="M60 110 Q56 80 42 52" />
      <path d="M60 110 Q60 76 62 40" />
      <path d="M60 110 Q66 86 82 62" />
      <Bloom cx={62} cy={30} r={11} />
      <Bloom cx={41} cy={46} r={7} n={6} />
      <path d="M82 62 Q76 50 82 44 Q88 50 82 62Z" />
      <path d="M58 92 Q46 88 44 78 Q54 80 58 92Z" />
      <path d="M62 84 Q74 80 78 72 Q68 72 62 84Z" />
    </g>
  ),
  // VIII · The Golden Girl: the sun on the horizon
  "golden-hour": (
    <g>
      <circle cx="60" cy="60" r="17" />
      <circle cx="60" cy="60" r="11" fill={GOLD} opacity="0.35" stroke="none" />
      {Array.from({ length: 16 }, (_, k) => {
        const a = (k * Math.PI) / 8;
        const r2 = k % 2 ? 29 : 35;
        return (
          <path
            key={k}
            d={`M${60 + 23 * Math.cos(a)} ${60 + 23 * Math.sin(a)} L${60 + r2 * Math.cos(a)} ${60 + r2 * Math.sin(a)}`}
          />
        );
      })}
      <path d="M14 102 L106 102" />
      <path d="M26 110 L94 110" strokeWidth="0.9" />
    </g>
  ),
  // IX · The Goddess: a laurel wreath around a star
  "wild-amber": (
    <g>
      <LaurelBranch />
      <LaurelBranch flip />
      <path d="M60 40 L64 56 L80 60 L64 64 L60 80 L56 64 L40 60 L56 56Z" fill={GOLD} stroke="none" />
    </g>
  ),
  // X · The Sprite: fairy wings
  "silver-sprite": (
    <g>
      <path d="M60 58 Q36 14 22 36 Q16 58 58 62" />
      <path d="M60 58 Q84 14 98 36 Q104 58 62 62" />
      <path d="M58 66 Q34 68 36 88 Q44 98 59 70" />
      <path d="M62 66 Q86 68 84 88 Q76 98 61 70" />
      <path d="M44 38 Q50 50 58 60 M76 38 Q70 50 62 60" strokeWidth="0.8" />
      <path d="M60 50 L60 90" strokeWidth="2" />
      <path d="M60 50 Q55 38 50 33 M60 50 Q65 38 70 33" />
      <circle cx="50" cy="33" r="1.6" fill={GOLD} />
      <circle cx="70" cy="33" r="1.6" fill={GOLD} />
    </g>
  ),
  // XI · The Rebel: a lightning bolt in a diamond
  "ice-couture": (
    <g>
      <path d="M60 10 L104 60 L60 110 L16 60Z" strokeWidth="0.9" />
      <path d="M66 26 L44 66 L58 66 L50 96 L78 52 L63 52 L72 26Z" fill={GOLD} stroke="none" />
    </g>
  ),
  // XII · The Witch: a crescent moon and a candle
  "obsidian-edge": (
    <g>
      <path d="M58.2 26.1 A34 34 0 1 0 85.6 76.8 A29 29 0 0 1 58.2 26.1Z" />
<g transform="translate(8 2)">
            <path d="M76 64 L76 100 L92 100 L92 64Z" />
      <path d="M76 68 Q79 74 82 68" strokeWidth="0.9" />
      <path d="M84 64 L84 59" strokeWidth="1" />
      <path d="M84 44 Q77 53 84 59 Q91 53 84 44Z" fill={GOLD} stroke="none" />
      <path d="M68 104 L100 104" />
      </g>
    </g>
  ),
};

/** Fixed star field so every card is calm and identical on every render. */
const STARS: [number, number, number, number][] = [
  [86, 132, 4, 0.9], [212, 120, 5, 1], [74, 210, 3, 0.7], [226, 190, 3.5, 0.8],
  [104, 100, 2.4, 0.6], [196, 92, 2.4, 0.6], [80, 300, 2.6, 0.6], [222, 286, 3, 0.7],
];
const DUST: [number, number][] = [
  [120, 120], [180, 136], [96, 168], [206, 160], [90, 252], [214, 240], [110, 330], [196, 326], [150, 102],
];

export function TarotCard({ archetype, className = "" }: { archetype: Archetype; className?: string }) {
  const index = ARCHETYPES.findIndex((a) => a.slug === archetype.slug);
  const numeral = NUMERALS[index] ?? "";
  const palette = archetype.palette;
  const corners: [number, number][] = [[18, 18], [282, 18], [18, 482], [282, 482]];

  return (
    <svg
      viewBox="0 0 300 500"
      role="img"
      aria-label={`${archetype.title} card, number ${numeral}`}
      className={`block h-auto w-full ${className}`}
    >
      <rect width="300" height="500" rx="16" fill="#2B2420" />
      <g fill="none" stroke={GOLD} strokeLinecap="round" strokeLinejoin="round">
        <rect x="10" y="10" width="280" height="480" rx="4" strokeWidth="1.2" />
        <rect x="18" y="18" width="264" height="464" rx="2" strokeWidth="0.6" />
        {corners.map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5} L${x - 5} ${y}Z`} fill="#2B2420" strokeWidth="0.8" />
        ))}

        {/* Numeral */}
        <path d="M98 56 L118 56 M182 56 L202 56" strokeWidth="0.6" />
        <circle cx="94" cy="56" r="1.4" fill={GOLD} stroke="none" />
        <circle cx="206" cy="56" r="1.4" fill={GOLD} stroke="none" />

        {/* Arched window */}
        <path d="M62 380 L62 176 A88 88 0 0 1 238 176 L238 380Z" strokeWidth="1" />
        <path d="M70 380 L70 178 A80 80 0 0 1 230 178 L230 380" strokeWidth="0.5" opacity="0.7" />
        {STARS.map(([x, y, s, o]) => (
          <Sparkle key={`${x}-${y}`} x={x} y={y} s={s} o={o} />
        ))}
        {DUST.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" fill={GOLD} stroke="none" opacity="0.7" />
        ))}

        {/* The character's symbol */}
        <g transform="translate(150 230) scale(1.32) translate(-60 -60)" strokeWidth="1.15">
          {SYMBOLS[archetype.slug]}
        </g>

        {/* Ground line inside the arch */}
        <path d="M70 352 L230 352" strokeWidth="0.5" opacity="0.7" />
      </g>

      {/* Palette */}
      {palette.map((c, i) => (
        <circle key={c + i} cx={132 + i * 18} cy="366" r="5" fill={c} stroke={GOLD} strokeWidth="0.6" />
      ))}

      <text x="150" y="64" textAnchor="middle" fill={GOLD} className="font-serif" fontSize="24" fontWeight="500">
        {numeral}
      </text>

      {/* Name banner */}
      <path d="M44 408 L256 408 M44 450 L256 450" stroke={GOLD} strokeWidth="0.6" />
      <text
        x="150"
        y="436"
        textAnchor="middle"
        fill={GOLD}
        className="font-serif"
        fontSize="22"
        fontWeight="600"
        letterSpacing="3.5"
      >
        {archetype.title.toUpperCase()}
      </text>
      <text x="150" y="470" textAnchor="middle" fill="#FAF7F2" fillOpacity="0.72" className="font-serif" fontSize="13" fontStyle="italic">
        {archetype.name}
      </text>
    </svg>
  );
}
