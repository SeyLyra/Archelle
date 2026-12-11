/**
 * Delicate line illustrations for picture answers.
 * Style: 1.25px espresso strokes, light ivory fills, a touch of gold. Drawn on a 120×100 canvas.
 */
import type { ReactNode } from "react";

const INK = "#2B2420";
const GOLD = "#B8976A";
const GOLD_DEEP = "#8A6A3F";
const PAPER = "#FAF7F2";

type Pt = [number, number];

/** Points (and direction in degrees) evenly spaced by length along a quadratic curve. */
function along(p0: Pt, c: Pt, p1: Pt, count: number, from = 0, to = 1) {
  const at = (t: number) => ({
    x: (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t ** 2 * p1[0],
    y: (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t ** 2 * p1[1],
    angle:
      (Math.atan2(
        2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]),
        2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]),
      ) * 180) / Math.PI,
  });
  const steps = 400;
  const lengths = [0];
  for (let i = 1; i <= steps; i++) {
    const a = at((i - 1) / steps);
    const b = at(i / steps);
    lengths.push(lengths[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = lengths[steps];
  return Array.from({ length: count }, (_, i) => {
    const target = total * (from + ((to - from) * i) / Math.max(1, count - 1));
    const k = lengths.findIndex((l) => l >= target);
    return at(Math.max(0, k) / steps);
  });
}

function Canvas({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 120 100"
      className="h-full w-full"
      fill="none"
      stroke={INK}
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/* Dainty pearls and gold drops */
function Pearls() {
  const pearls = along([14, 16], [60, 96], [106, 16], 19, 0.03, 0.97);
  const drop = (x: number) => (
    <g key={x}>
      <circle cx={x} cy={70} r={2.2} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={0.9} />
      <path d={`M${x} 72.2 V78`} stroke={GOLD_DEEP} strokeWidth={0.9} />
      <path
        d={`M${x} 78 C ${x - 4.5} 84, ${x - 4.5} 90, ${x} 91.5 C ${x + 4.5} 90, ${x + 4.5} 84, ${x} 78 Z`}
        fill={GOLD}
        fillOpacity={0.35}
        stroke={GOLD_DEEP}
        strokeWidth={0.9}
      />
    </g>
  );
  return (
    <Canvas>
      <path d="M14 16 Q60 96 106 16" strokeWidth={0.5} opacity={0.5} />
      {pearls.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3.1} fill={PAPER} />
      ))}
      {drop(20)}
      {drop(100)}
    </Canvas>
  );
}

/* Classic studs and a fine watch */
function Watch() {
  const ticks = [0, 90, 180, 270];
  return (
    <Canvas>
      {/* strap */}
      <path d="M53 10 V33 M67 10 V33 M53 71 V92 M67 71 V92" />
      <path d="M53 10 H67 M53 92 H67" />
      <path d="M53 84 H67" strokeWidth={0.8} />
      <circle cx={60} cy={88} r={0.9} fill={INK} stroke="none" />
      {/* case and dial */}
      <circle cx={60} cy={52} r={19} fill={PAPER} />
      <circle cx={60} cy={52} r={15.5} stroke={GOLD_DEEP} strokeWidth={0.9} />
      <rect x={78.5} y={49.5} width={3.5} height={5} rx={1} fill={PAPER} />
      {ticks.map((a) => (
        <path
          key={a}
          d="M60 39.5 V42.5"
          transform={`rotate(${a} 60 52)`}
          strokeWidth={1}
        />
      ))}
      <path d="M60 52 L60 43.5 M60 52 L66 55" strokeWidth={1.1} />
      <circle cx={60} cy={52} r={1} fill={GOLD_DEEP} stroke="none" />
      {/* studs */}
      {[22, 98].map((x) => (
        <g key={x}>
          <circle cx={x} cy={50} r={4.6} fill={PAPER} />
          <circle cx={x} cy={50} r={2.2} fill={GOLD} fillOpacity={0.45} stroke={GOLD_DEEP} strokeWidth={0.8} />
        </g>
      ))}
    </Canvas>
  );
}

/* Layered, earthy, handmade */
function Layered() {
  const beads = along([22, 14], [60, 88], [98, 14], 9, 0.2, 0.8);
  const sizes = [2.4, 3.2, 2.6, 3.6, 4.2, 3.4, 2.7, 3.1, 2.5];
  return (
    <Canvas>
      {/* fine chain */}
      <path d="M18 14 Q60 58 102 14" strokeWidth={0.8} />
      <circle cx={60} cy={36} r={1.8} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={0.8} />
      {/* beaded cord */}
      <path d="M22 14 Q60 88 98 14" strokeWidth={0.6} opacity={0.6} />
      {beads.map((b, i) => (
        <ellipse
          key={i}
          cx={b.x}
          cy={b.y}
          rx={sizes[i]}
          ry={sizes[i] * 0.85}
          transform={`rotate(${b.angle} ${b.x} ${b.y})`}
          fill={i % 3 === 1 ? GOLD : PAPER}
          fillOpacity={i % 3 === 1 ? 0.4 : 1}
        />
      ))}
      {/* long cord with a leaf pendant */}
      <path d="M26 14 Q60 116 94 14" strokeWidth={0.8} />
      <path d="M60 65 V68" strokeWidth={0.8} />
      <path d="M60 68 C 53 74, 53 84, 60 92 C 67 84, 67 74, 60 68 Z" fill={PAPER} />
      <path d="M60 71 V89 M60 77 L56.5 74.5 M60 82 L63.5 79.5 M60 86 L57 84" strokeWidth={0.7} />
    </Canvas>
  );
}

/* Chunky silver and ear cuffs */
function Chunky() {
  const links = along([10, 18], [22, 96], [80, 86], 8, 0.02, 0.98);
  return (
    <Canvas>
      {links.map((l, i) => (
        <g key={i} transform={`rotate(${l.angle} ${l.x} ${l.y})`}>
          {i % 2 === 0 ? (
            <>
              <rect x={l.x - 8.5} y={l.y - 5.5} width={17} height={11} rx={5.5} fill={PAPER} strokeWidth={1.7} />
              <rect x={l.x - 4.5} y={l.y - 1.8} width={9} height={3.6} rx={1.8} strokeWidth={1.1} />
            </>
          ) : (
            <rect x={l.x - 8.5} y={l.y - 2.2} width={17} height={4.4} rx={2.2} fill={PAPER} strokeWidth={1.7} />
          )}
        </g>
      ))}
      {/* ear */}
      <path d="M84 18 C 100 14, 110 30, 106 46 C 104 54, 98 58, 96 64 C 94 70, 92 76, 86 76 C 82 76, 81 72, 82 69" />
      <path d="M88 26 C 98 24, 102 34, 99 42 C 97 48, 92 48, 91 54" strokeWidth={0.9} />
      {/* cuffs */}
      <path d="M101 19.5 C 104 21, 106 23, 107.5 26" strokeWidth={2.4} />
      <path d="M104.5 33 C 107.5 33.5, 109.5 35, 110.5 37.5" strokeWidth={2.4} />
      <circle cx={88} cy={72} r={2.4} fill={PAPER} strokeWidth={1.4} />
    </Canvas>
  );
}

/* ── Q5 Fabric ───────────────────────────────────── */

function SilkLace() {
  const scallops = Array.from({ length: 13 }, (_, i) => 22 + i * 6);
  return (
    <Canvas>
      <path
        d="M14 22 C 34 14, 46 34, 62 28 S 92 14, 106 24 C 100 46, 106 62, 100 80 L22 80 C 16 62, 20 44, 14 22 Z"
        fill={GOLD}
        fillOpacity={0.14}
      />
      <path d="M38 24 C 42 44, 34 60, 42 79 M62 28 C 60 46, 68 62, 62 79 M84 20 C 86 40, 80 60, 84 79" strokeWidth={0.8} />
      <path d={`M22 80 ${scallops.map(() => "q3 7 6 0").join(" ")}`} fill={PAPER} />
      {scallops.map((x) => (
        <circle key={x} cx={x + 3} cy={82.5} r={1} strokeWidth={0.7} />
      ))}
      {scallops.slice(0, -1).map((x) => (
        <circle key={`e${x}`} cx={x + 6} cy={76} r={0.8} strokeWidth={0.6} />
      ))}
    </Canvas>
  );
}

function Tailoring() {
  return (
    <Canvas>
      <path d="M30 14 L46 9 L60 22 L74 9 L90 14 L96 94 L24 94 Z" fill={PAPER} />
      <path d="M46 9 L38 34 L46 36 L44 40 L60 64" />
      <path d="M74 9 L82 34 L74 36 L76 40 L60 64" />
      <path d="M52 16 L60 30 L68 16" strokeWidth={0.8} />
      <path d="M60 64 V94" />
      <circle cx={60} cy={72} r={1.7} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={0.7} />
      <circle cx={60} cy={82} r={1.7} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={0.7} />
      <path d="M32 74 H47 M73 74 H88 M74 48 H85" strokeWidth={0.9} />
      <path d="M38 14 L30 94 M82 14 L90 94" strokeWidth={0.5} opacity={0.5} />
    </Canvas>
  );
}

function DenimLinen() {
  const weave = Array.from({ length: 9 }, (_, i) => 34 + i * 6);
  return (
    <Canvas>
      {/* folded linen */}
      <rect x={30} y={16} width={60} height={20} rx={4} fill={PAPER} />
      {weave.map((x) => (
        <path key={x} d={`M${x} 18 V34`} strokeWidth={0.4} opacity={0.55} />
      ))}
      <path d="M32 22 H88 M32 28 H88" strokeWidth={0.4} opacity={0.55} />
      {/* folded denim */}
      <rect x={20} y={40} width={80} height={24} rx={4} fill={PAPER} />
      <rect x={24} y={64} width={72} height={24} rx={4} fill={PAPER} />
      <path d="M24 44 H96 M28 68 H92" strokeWidth={0.7} strokeDasharray="2 2" />
      <path d="M46 46 H66 V58 L56 62 L46 58 Z" strokeWidth={0.9} />
      <path d="M49 49 H63 V56.5 L56 59.3 L49 56.5 Z" strokeWidth={0.6} strokeDasharray="1.6 1.6" />
      <circle cx={84} cy={76} r={1.6} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={0.7} />
    </Canvas>
  );
}

function LeatherMetal() {
  const links = along([33, 50], [60, -4], [87, 50], 15, 0, 1);
  return (
    <Canvas>
      {links.map((l, i) => (
        <rect
          key={i}
          x={l.x - 3}
          y={l.y - (i % 2 ? 0.9 : 1.9)}
          width={6}
          height={i % 2 ? 1.8 : 3.8}
          rx={i % 2 ? 0.9 : 1.9}
          transform={`rotate(${l.angle} ${l.x} ${l.y})`}
          stroke={GOLD_DEEP}
          strokeWidth={0.9}
          fill={PAPER}
        />
      ))}
      <path d="M30 50 H90 L96 92 H24 Z" fill={PAPER} strokeWidth={1.4} />
      <path d="M30 50 H90 L85 72 Q60 80 35 72 Z" fill={PAPER} strokeWidth={1.2} />
      <path d="M33 53 H87 L83 70 Q60 77 37 70 Z" strokeWidth={0.5} strokeDasharray="1.5 1.5" />
      <rect x={55} y={71} width={10} height={7} rx={1.5} fill={GOLD} fillOpacity={0.5} stroke={GOLD_DEEP} strokeWidth={0.9} />
    </Canvas>
  );
}

/* ── Q6 Evening ───────────────────────────────────── */

function GardenDinner() {
  const leaves = along([6, 12], [60, 40], [114, 12], 11, 0.05, 0.95);
  const flame = (x: number, y: number) => (
    <path
      d={`M${x} ${y} C ${x - 3} ${y + 4}, ${x - 2} ${y + 8}, ${x} ${y + 8} C ${x + 2} ${y + 8}, ${x + 3} ${y + 4}, ${x} ${y} Z`}
      fill={GOLD}
      fillOpacity={0.6}
      stroke={GOLD_DEEP}
      strokeWidth={0.8}
    />
  );
  return (
    <Canvas>
      <path d="M6 12 Q60 40 114 12" strokeWidth={0.8} />
      {leaves.map((l, i) => (
        <ellipse
          key={i}
          cx={l.x}
          cy={l.y + (i % 2 ? 3.5 : -3.5)}
          rx={4}
          ry={1.8}
          transform={`rotate(${l.angle + (i % 2 ? 35 : -35)} ${l.x} ${l.y + (i % 2 ? 3.5 : -3.5)})`}
          fill={PAPER}
          strokeWidth={0.8}
        />
      ))}
      <path d="M8 80 H112" />
      <path d="M14 80 L18 94 M106 80 L102 94" strokeWidth={0.8} />
      <rect x={38} y={54} width={6} height={26} rx={1} fill={PAPER} />
      <rect x={76} y={48} width={6} height={32} rx={1} fill={PAPER} />
      {flame(41, 44)}
      {flame(79, 38)}
      <path d="M53 62 Q53 72 59 72 Q65 72 65 62 Z" fill={PAPER} />
      <path d="M59 72 V79 M55 80 H63" />
      <path d="M54.5 66 Q59 68 63.5 66" stroke={GOLD_DEEP} strokeWidth={0.8} />
    </Canvas>
  );
}

function Opera() {
  return (
    <Canvas>
      <path d="M18 92 V34 Q60 2 102 34 V92" fill={PAPER} />
      <path d="M18 34 C 30 40, 36 60, 34 92 L18 92 Z" fill={GOLD} fillOpacity={0.18} />
      <path d="M102 34 C 90 40, 84 60, 86 92 L102 92 Z" fill={GOLD} fillOpacity={0.18} />
      <path d="M24 40 C 28 56, 28 76, 26 92 M96 40 C 92 56, 92 76, 94 92" strokeWidth={0.7} />
      <path d="M18 34 Q60 54 102 34" />
      <path d="M60 18 V30" strokeWidth={0.8} />
      <path d="M48 34 Q60 44 72 34" />
      <path d="M52 38 Q60 46 68 38" strokeWidth={0.7} />
      {[48, 60, 72].map((x, i) => (
        <circle key={x} cx={x} cy={i === 1 ? 31 : 33} r={1.4} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={0.6} />
      ))}
      <path d="M60 44 L58.2 48 L60 51 L61.8 48 Z" strokeWidth={0.7} fill={PAPER} />
      <path d="M8 92 H112" />
    </Canvas>
  );
}

function BeachSunset() {
  const wave = (y: number, x0 = 10, n = 8) =>
    `M${x0} ${y} ${Array.from({ length: n }, () => "q6 -4 12 0").join(" ")}`;
  return (
    <Canvas>
      <path d="M38 60 A22 22 0 0 1 82 60" fill={GOLD} fillOpacity={0.35} stroke={GOLD_DEEP} />
      <path d="M8 60 H112" />
      <path d="M46 66 H74 M50 71 H70 M55 76 H65" stroke={GOLD_DEEP} strokeWidth={0.9} />
      <path d={wave(86, 12, 8)} strokeWidth={0.9} />
      <path d={wave(94, 18, 7)} strokeWidth={0.7} opacity={0.7} />
      <path d="M84 26 q3 -3 6 0 q3 -3 6 0 M94 18 q2 -2 4 0 q2 -2 4 0" strokeWidth={0.9} />
    </Canvas>
  );
}

function Rooftop() {
  const bulbsA = along([6, 18], [33, 40], [60, 20], 6, 0.1, 0.9);
  const bulbsB = along([60, 20], [87, 40], [114, 18], 6, 0.1, 0.9);
  const windows: Pt[] = [[24, 58], [24, 66], [47, 46], [51, 46], [47, 54], [51, 54], [70, 54], [70, 62], [91, 62], [95, 62]];
  return (
    <Canvas>
      <path d="M6 18 Q33 40 60 20 Q87 40 114 18" strokeWidth={0.8} />
      {[...bulbsA, ...bulbsB].map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y + 3} r={2} fill={GOLD} fillOpacity={0.55} stroke={GOLD_DEEP} strokeWidth={0.7} />
      ))}
      <path
        d="M8 94 V66 H20 V52 H32 V72 H42 V40 H56 V60 H66 V48 H78 V66 H88 V56 H100 V72 H112 V94 Z"
        fill={PAPER}
      />
      {windows.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 1} y={y - 1.5} width={2} height={3} strokeWidth={0.6} />
      ))}
    </Canvas>
  );
}

/* ── Q9 Scent ─────────────────────────────────────── */

function Petals({ x, y, r, n = 5 }: { x: number; y: number; r: number; n?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y - r}
          rx={r * 0.55}
          ry={r}
          transform={`rotate(${(360 / n) * i} ${x} ${y})`}
          fill={PAPER}
          strokeWidth={0.8}
        />
      ))}
      <circle cx={x} cy={y} r={r * 0.3} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={0.6} />
    </g>
  );
}

function RosePeony() {
  return (
    <Canvas>
      <path d="M46 54 Q50 74 44 94 M82 70 Q80 82 84 94" strokeWidth={0.9} />
      <ellipse cx={38} cy={76} rx={7} ry={3} transform="rotate(-30 38 76)" fill={PAPER} strokeWidth={0.8} />
      <ellipse cx={56} cy={72} rx={7} ry={3} transform="rotate(25 56 72)" fill={PAPER} strokeWidth={0.8} />
      <path d="M32 40 C 30 24, 46 18, 56 24 C 68 30, 64 50, 52 54 C 40 58, 32 52, 32 40 Z" fill={GOLD} fillOpacity={0.16} />
      <path d="M47 39 m-3 0 a3 3 0 1 1 3 3 a6 6 0 1 1 -6 -6 a9 9 0 1 1 9 9" strokeWidth={0.9} />
      <Petals x={82} y={62} r={8} n={7} />
    </Canvas>
  );
}

function WhiteFlorals() {
  return (
    <Canvas>
      <rect x={58} y={20} width={18} height={14} rx={2} fill={GOLD} fillOpacity={0.4} stroke={GOLD_DEEP} />
      <rect x={62} y={34} width={10} height={8} fill={PAPER} />
      <rect x={50} y={42} width={34} height={46} rx={5} fill={PAPER} />
      <rect x={55} y={60} width={24} height={12} rx={1} strokeWidth={0.7} />
      <Petals x={28} y={40} r={7} />
      <Petals x={30} y={74} r={6} />
      <Petals x={98} y={78} r={5} />
    </Canvas>
  );
}

function Citrus() {
  const segs = Array.from({ length: 8 }, (_, i) => (i * 360) / 8);
  return (
    <Canvas>
      <circle cx={46} cy={42} r={22} fill={GOLD} fillOpacity={0.22} stroke={GOLD_DEEP} />
      <circle cx={46} cy={42} r={18.5} strokeWidth={0.8} />
      {segs.map((a) => (
        <path key={a} d="M46 42 V24.5" transform={`rotate(${a} 46 42)`} strokeWidth={0.7} />
      ))}
      {[
        [84, 34, 10], [92, 42, 30], [80, 46, 55], [94, 28, 15],
      ].map(([x, y, r]) => (
        <rect key={`${x}-${y}`} x={x - 2} y={y - 2} width={4} height={4} transform={`rotate(${r} ${x} ${y})`} strokeWidth={0.7} fill={PAPER} />
      ))}
      <path d={`M8 80 ${Array.from({ length: 9 }, () => "q6 -5 12 0").join(" ")}`} strokeWidth={0.9} />
      <path d={`M14 90 ${Array.from({ length: 8 }, () => "q6 -4 12 0").join(" ")}`} strokeWidth={0.7} opacity={0.7} />
    </Canvas>
  );
}

function OudLeather() {
  return (
    <Canvas>
      <path d="M24 86 C 18 72, 32 66, 26 54 C 20 42, 32 36, 28 22 M32 86 C 28 76, 38 70, 34 60 C 31 52, 38 48, 36 40" strokeWidth={0.8} />
      <path d="M16 90 L28 84 L36 90 L24 94 Z M30 92 L40 86 L46 92 Z" fill={PAPER} strokeWidth={0.9} />
      <path d="M56 50 Q56 40 66 38 H78 Q88 40 88 50 V86 Q88 92 82 92 H62 Q56 92 56 86 Z" fill={GOLD} fillOpacity={0.4} stroke={GOLD_DEEP} />
      <rect x={66} y={26} width={12} height={12} rx={1.5} fill={INK} />
      <path d="M78 36 L98 48 L94 57 L82 50" fill={PAPER} strokeWidth={0.9} />
      <circle cx={93} cy={50.5} r={1.2} strokeWidth={0.7} />
    </Canvas>
  );
}

export const ILLUSTRATIONS = {
  "jewellery-pearls": Pearls,
  "jewellery-watch": Watch,
  "jewellery-layered": Layered,
  "jewellery-chunky": Chunky,
  "fabric-silk": SilkLace,
  "fabric-tailoring": Tailoring,
  "fabric-denim": DenimLinen,
  "fabric-leather": LeatherMetal,
  "evening-garden": GardenDinner,
  "evening-opera": Opera,
  "evening-beach": BeachSunset,
  "evening-rooftop": Rooftop,
  "scent-rose": RosePeony,
  "scent-white": WhiteFlorals,
  "scent-citrus": Citrus,
  "scent-oud": OudLeather,
} as const;

export type IllustrationId = keyof typeof ILLUSTRATIONS;
