import type { MakeupLook, Swatch } from "@/lib/report";

// The look's shades as the products she'd buy: a pencil, a shadow pan, a blush compact, a lipstick or gloss.
// Drawn in her real shade colours, with the product type and the shade name under each.

type Kind = "brow" | "shadow" | "shimmer" | "blush" | "bronzer" | "highlight" | "liner" | "lipstick" | "gloss";

const LABEL: Record<Kind, string> = {
  brow: "Brow pencil",
  shadow: "Eyeshadow",
  shimmer: "Shimmer",
  blush: "Blush",
  bronzer: "Bronzer",
  highlight: "Highlighter",
  liner: "Eyeliner",
  lipstick: "Lipstick",
  gloss: "Gloss",
};

export type PaletteItem = { kind: Kind; shade: string; hex: string };

export function paletteFor(look: MakeupLook): PaletteItem[] {
  const c = look.chart;
  const find = (hex?: string): Swatch | undefined => (hex ? look.shades.find((s) => s.hex === hex) : undefined);
  const glossy = (s: Swatch) => /gloss/i.test(s.name) || look.steps.some((t) => /gloss/i.test(t) && t.toLowerCase().includes(s.name.toLowerCase()));
  const items: PaletteItem[] = [];
  const add = (kind: Kind, s?: Swatch) => {
    if (s && !items.some((i) => i.hex === s.hex && i.kind === kind)) items.push({ kind, shade: s.name, hex: s.hex });
  };
  const liner = find(c.liner ?? c.tightline);
  if (liner) items.push({ kind: "brow", shade: "Matched to your hair", hex: liner.hex });
  const lid = find(c.lid);
  add(lid && /shimmer|glow|metal|foil/i.test(lid.name) ? "shimmer" : "shadow", lid);
  add("shadow", find(c.crease));
  add("liner", liner);
  add("blush", find(c.blush));
  add("bronzer", find(c.contour ?? c.nose));
  if (c.highlight) items.push({ kind: "highlight", shade: "Soft glow", hex: "#F1DEC0" });
  const lips = find(c.lips);
  if (lips) add(glossy(lips) ? "gloss" : "lipstick", lips);
  return items;
}

function Icon({ kind, hex }: { kind: Kind; hex: string }) {
  const line = "#2B2420";
  const common = { width: 44, height: 64, viewBox: "0 0 44 64", "aria-hidden": true as const };
  switch (kind) {
    case "brow":
    case "liner":
      // A pencil, tip up.
      return (
        <svg {...common}>
          <path d="M18 14 L22 4 L26 14 Z" fill={hex} stroke={line} strokeOpacity=".25" />
          <rect x="18" y="14" width="8" height="44" rx="1" fill={kind === "brow" ? "#D9C8B4" : "#3A302B"} />
          <rect x="18" y="14" width="8" height="5" fill={hex} opacity=".85" />
        </svg>
      );
    case "lipstick":
      return (
        <svg {...common}>
          <path d="M15 26 L15 14 Q15 6 29 4 L29 26 Z" fill={hex} />
          <rect x="13" y="26" width="18" height="8" rx="1" fill="#C9A96E" />
          <rect x="11" y="34" width="22" height="26" rx="2" fill="#2B2420" />
        </svg>
      );
    case "gloss":
      return (
        <svg {...common}>
          <rect x="16" y="4" width="12" height="18" rx="2" fill="#2B2420" />
          <rect x="15" y="22" width="14" height="38" rx="4" fill={hex} opacity=".85" stroke={line} strokeOpacity=".2" />
          <rect x="18" y="26" width="3" height="28" rx="1.5" fill="#fff" opacity=".45" />
        </svg>
      );
    default: {
      // A round pan in a compact.
      const shine = kind === "shimmer" || kind === "highlight";
      return (
        <svg {...common}>
          <circle cx="22" cy="34" r="19" fill="#EFE6DA" stroke={line} strokeOpacity=".15" />
          <circle cx="22" cy="34" r="14" fill={hex} />
          {shine && <ellipse cx="17" cy="29" rx="6" ry="3.5" fill="#fff" opacity=".45" transform="rotate(-30 17 29)" />}
        </svg>
      );
    }
  }
}

export function ProductPalette({ look, sample, narrow }: { look: MakeupLook; sample?: boolean; narrow?: boolean }) {
  const items = paletteFor(look);
  if (!items.length) return null;
  return (
    <div>
      <p className="label-caps text-espresso">Product palette</p>
      <ul className={`mt-4 grid grid-cols-3 gap-x-3 gap-y-5 ${narrow ? "" : "sm:grid-cols-4 lg:grid-cols-6"}`} aria-label="Products for this look">
        {items.map((i) => (
          <li key={i.kind + i.hex} className="flex flex-col items-center text-center">
            <Icon kind={i.kind} hex={i.hex} />
            <span className="label-caps mt-2 text-taupe">{LABEL[i.kind]}</span>
            <span className="mt-0.5 text-[15px] leading-snug">{sample ? i.shade.replace("your", "her") : i.shade}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
