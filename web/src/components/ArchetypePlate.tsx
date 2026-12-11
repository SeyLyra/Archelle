import { FaceChart } from "@/components/FaceChart";
import type { Archetype } from "@/lib/archetypes";
import type { FaceChartPlan } from "@/lib/report";

export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The archetype's own makeup, drawn in its palette. */
export function archetypePlan(a: Archetype): FaceChartPlan {
  const byDark = [...a.palette].sort((x, y) => luminance(y) - luminance(x));
  const [, mid, deep] = byDark;
  const bold = a.intensity === "Bold";
  return {
    blush: mid,
    highlight: a.intensity !== "Soft",
    lid: mid,
    crease: a.intensity === "Soft" ? undefined : deep,
    liner: a.intensity === "Soft" ? undefined : "#2B2420",
    wing: bold || a.essence === "Edgy",
    lips: bold ? deep : mid,
  };
}

/** A quiet colour plate: the archetype's face chart on its lightest shade, with its palette. */
export function ArchetypePlate({ archetype: a, className = "" }: { archetype: Archetype; className?: string }) {
  const light = [...a.palette].sort((x, y) => luminance(y) - luminance(x))[0];

  return (
    <div
      role="img"
      aria-label={`${a.title}: ${a.name} colour plate`}
      className={`relative flex aspect-[2/3] flex-col items-center justify-center gap-[8%] overflow-hidden rounded-card shadow-soft ${className}`}
      style={{ backgroundColor: light }}
    >
      <div className="flex aspect-square w-[66%] items-center justify-center overflow-hidden rounded-full bg-ivory/90 p-[5%]">
        <FaceChart shape="oval" plan={archetypePlan(a)} label="" className="!h-full !w-auto" />
      </div>
      <div className="flex gap-[6%] w-[44%] justify-center">
        {a.palette.map((hex) => (
          <span key={hex} className="aspect-square w-[26%] rounded-full border border-ivory" style={{ backgroundColor: hex }} />
        ))}
      </div>
    </div>
  );
}
