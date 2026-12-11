import Image from "next/image";
import { ARCHETYPES, type Archetype } from "@/lib/archetypes";

const NUMERALS = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
];
const GEMS = { Soft: 1, Balanced: 2, Bold: 3 } as const;
const GOLD = "#B8976A";

function Gem({ on, colour }: { on: boolean; colour: string }) {
  return (
    <svg viewBox="0 0 20 20" className="size-[6.4cqw]" aria-hidden="true">
      <path
        d="M10 1 L19 10 L10 19 L1 10Z"
        fill={on ? colour : "transparent"}
        stroke={GOLD}
        strokeWidth="2"
        opacity={on ? 1 : 0.55}
      />
      {on && (
        <path d="M10 4 L13 10 L10 8.5 L7 10Z" fill="#FFF6E8" opacity="0.55" />
      )}
    </svg>
  );
}

/**
 * Archelle's collector card for an archetype: name plate, intensity gems, art window,
 * type line and text box. Uses the character art when it has been added; until then,
 * the archetype's face chart in its own shades.
 */
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The archetype's own makeup, drawn in its palette. */
export function ArchetypeCard({
  archetype: a,
  art,
  sizes,
  priority,
  className = "",
}: {
  archetype: Archetype;
  /** The character picture's path, or null for the face-chart placeholder. */
  art: string | null;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  // A finished card illustration (frame and name drawn in) is shown as the whole card.
  if (art) {
    return (
      <div className={className}>
        <div className="group/card relative aspect-[2/3] overflow-hidden rounded-[4%/2.7%] shadow-[0_10px_30px_rgba(43,36,32,0.22)]">
          <Image
            src={art}
            alt={`${a.title} card: ${a.name}`}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,248,230,0.28)_45%,transparent_60%)] bg-[length:250%_100%] bg-[position:100%_0] opacity-0 transition-[opacity,background-position] duration-700 group-hover/card:bg-[position:0%_0] group-hover/card:opacity-100"
          />
        </div>
      </div>
    );
  }

  const byLight = [...a.palette].sort((x, y) => luminance(y) - luminance(x));
  const [light, mid, deep] = byLight;
  const frame = luminance(mid) > 0.45 ? deep : mid; // keep the frame rich enough for ivory plates to stand out
  const numeral =
    NUMERALS[ARCHETYPES.findIndex((x) => x.slug === a.slug)] ?? "";
  const gems = GEMS[a.intensity];
  const gemColour = luminance(frame) > 0.3 ? "#8A6A3F" : light;

  return (
    <div className={`@container ${className}`}>
      <div
        role="img"
        aria-label={`${a.title} collector card: ${a.name}, ${a.intensity} ${a.essence}`}
        className="group/card relative aspect-[63/88] overflow-hidden rounded-[4.5cqw] shadow-[0_10px_30px_rgba(43,36,32,0.18)]"
        style={{ backgroundColor: frame }}
      >
        <FrameOrnaments id={a.slug} />

        <div className="absolute inset-x-[6cqw] top-[6cqw] bottom-[7.5cqw] flex flex-col">
          {/* name plate */}
          <div className="relative flex h-[11cqw] items-center justify-between rounded-[1cqw] bg-ivory px-[3.2cqw] shadow-[inset_0_0_0_0.45cqw_#B8976A,inset_0_0_0_0.9cqw_#FAF7F2,inset_0_0_0_1.1cqw_rgba(184,151,106,0.6)]">
            <span className="truncate font-serif text-[7.2cqw] font-semibold leading-none text-espresso">{a.title}</span>
            <span className="font-serif text-[4.6cqw] font-medium italic leading-none text-gold-deep">{numeral}</span>
          </div>

          {/* intensity gems */}
          <div className="flex h-[9cqw] items-center justify-end gap-[1.2cqw] pr-[1cqw]">
            <span className="sr-only">{a.intensity} intensity</span>
            {[0, 1, 2].map((i) => (
              <Gem key={i} on={i < gems} colour={gemColour} />
            ))}
          </div>

          {/* art window */}
          <div
            className="relative mx-[1.5cqw] aspect-square overflow-hidden rounded-[0.8cqw] shadow-[0_0_0_0.6cqw_#B8976A,0_0_0_1.2cqw_rgba(43,36,32,0.35),0_0_0_1.5cqw_#B8976A]"
            style={{ backgroundColor: light }}
          >
            {art ? (
              <Image src={art} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center">
                <Sparkles />
                <div
                  className="relative aspect-square w-[56%] rounded-full shadow-[0_0_0_0.5cqw_rgba(184,151,106,0.7)]"
                  style={{ background: `conic-gradient(${a.palette.join(", ")}, ${a.palette[0]})` }}
                />
              </div>
            )}
            {/* foil shine */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(115deg,transparent_30%,rgba(255,246,232,0.55)_48%,transparent_62%)] transition-transform duration-[1200ms] ease-out group-hover/card:translate-x-full motion-reduce:hidden"
            />
          </div>

          {/* text box with essence medallion */}
          <div className="relative mt-[4cqw] flex flex-1 flex-col rounded-[1cqw] bg-ivory px-[3.2cqw] pt-[5.6cqw] pb-[2cqw] text-center shadow-[inset_0_0_0_0.45cqw_#B8976A,inset_0_0_0_0.9cqw_#FAF7F2,inset_0_0_0_1.1cqw_rgba(184,151,106,0.6)]">
            <Medallion essence={a.essence} frame="#2B2420" />
            <p className="font-serif text-[4.3cqw] font-semibold uppercase leading-none tracking-[0.06em] text-espresso">
              [{a.intensity} / {a.essence}]
            </p>
            <p className="mt-[1.4cqw] font-serif text-[4.5cqw] italic leading-[1.15] text-espresso">{a.tagline}</p>
            <div className="mt-auto flex items-end justify-between gap-[2cqw] text-left border-t-[0.25cqw] border-gold/40 pt-[1.2cqw]">
              <span className="font-serif text-[3.8cqw] leading-tight text-espresso">{a.name}</span>
              <span className="flex gap-[1cqw]" aria-hidden="true">
                {a.palette.map((hex) => (
                  <span key={hex} className="size-[3.6cqw] rounded-full border-[0.3cqw] border-gold" style={{ backgroundColor: hex }} />
                ))}
              </span>
            </div>
          </div>
        </div>

        {/* set line */}
        <p className="absolute inset-x-0 bottom-[2.6cqw] text-center font-serif text-[3cqw] uppercase leading-none tracking-[0.3em] text-gold">
          Archelle · {numeral} / XII
        </p>
      </div>
    </div>
  );
}

/** Parchment texture, double gold border and filigree corners, drawn over the frame colour. */
function FrameOrnaments({ id }: { id: string }) {
  const corner = "M14 70 C14 36 36 14 70 14 M24 70 C24 44 44 24 70 24 M14 70 c10 0 16 -6 16 -16 M70 14 c0 10 -6 16 -16 16";
  return (
    <svg viewBox="0 0 630 880" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <filter id={`grain-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 0.17  0 0 0 0 0.14  0 0 0 0 0.12  0 0 0 0.55 0" />
        </filter>
        <filter id={`mottle-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="9" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 0.96  0 0 0 0 0.9  0 0 0 0.9 -0.35" />
        </filter>
      </defs>
      <rect width="630" height="880" filter={`url(#mottle-${id})`} opacity="0.35" />
      <rect width="630" height="880" filter={`url(#grain-${id})`} opacity="0.25" />
      <g fill="none" stroke={GOLD} strokeLinecap="round">
        <rect x="12" y="12" width="606" height="856" rx="22" strokeWidth="3" />
        <rect x="22" y="22" width="586" height="836" rx="16" strokeWidth="1.2" opacity="0.7" />
        {[
          "",
          "translate(630 0) scale(-1 1)",
          "translate(0 880) scale(1 -1)",
          "translate(630 880) scale(-1 -1)",
        ].map((t) => (
          <g key={t} transform={t || undefined} strokeWidth="2.2">
            <path d={corner} />
            <circle cx="34" cy="34" r="4" fill={GOLD} />
          </g>
        ))}
      </g>
    </svg>
  );
}

function Sparkles() {
  const stars: [number, number, number][] = [[14, 16, 3], [84, 12, 2.2], [90, 70, 3], [10, 82, 2.4], [78, 90, 1.8], [22, 50, 1.6]];
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
      {stars.map(([x, y, r]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - r * 2}Q${x} ${y} ${x + r * 2} ${y}Q${x} ${y} ${x} ${y + r * 2}Q${x} ${y} ${x - r * 2} ${y}Q${x} ${y} ${x} ${y - r * 2}Z`} fill="#FAF7F2" opacity="0.85" />
      ))}
    </svg>
  );
}

const SIGILS: Record<Archetype["essence"], React.ReactNode> = {
  // a rose
  Romantic: (
    <g>
      <circle cx="12" cy="11" r="5.2" />
      <path d="M12 6.5c-2 1.6-2 4.4 0 6 2-1.6 2-4.4 0-6M12 16.2V21M12 19l-3-2M12 18.5l3-1.8" />
    </g>
  ),
  // a pearl on a fine line
  Classic: (
    <g>
      <path d="M4 7c3 4 13 4 16 0" />
      <circle cx="12" cy="14.5" r="4.6" />
      <circle cx="10.5" cy="13" r="1.1" fill={GOLD} stroke="none" />
    </g>
  ),
  // a leaf
  Natural: (
    <g>
      <path d="M5 19C5 9 11 5 19 5c0 8-4 14-14 14z" />
      <path d="M5 19L15 9" />
    </g>
  ),
  // a lightning star
  Edgy: <path d="M13 3L6 13h5l-1 8 7-10h-5z" />,
};

function Medallion({ essence, frame }: { essence: Archetype["essence"]; frame: string }) {
  return (
    <span
      className="absolute left-1/2 top-0 flex size-[8cqw] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-[0_0_0_0.45cqw_#B8976A,0_0_0_0.9cqw_#FAF7F2,0_0_0_1.15cqw_#B8976A]"
      style={{ backgroundColor: frame }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-[5cqw]" fill="none" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {SIGILS[essence]}
      </svg>
    </span>
  );
}
