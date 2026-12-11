import { archetypePlan } from "@/components/ArchetypePlate";
import { FaceChart } from "@/components/FaceChart";
import { ARCHETYPES, getArchetype } from "@/lib/archetypes";

/** Opening visual: a face chart wearing The Heiress, ringed by all twelve palettes. */
export function HeroDeck({ className = "" }: { className?: string }) {
  const a = getArchetype("champagne-classic")!;
  const ring = ARCHETYPES.map((x, i) => {
    const angle = (i / ARCHETYPES.length) * Math.PI * 2 - Math.PI / 2;
    return { slug: x.slug, hex: x.palette[1], x: 50 + 44 * Math.cos(angle), y: 50 + 44 * Math.sin(angle) };
  });

  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-cream ${className}`}>
      <div className="relative aspect-square h-[86%] max-h-[560px]">
        <div className="absolute inset-[12%] rounded-full border border-gold/40" aria-hidden="true" />
        {ring.map((d) => (
          <span
            key={d.slug}
            aria-hidden="true"
            className="absolute size-[7%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ivory shadow-soft"
            style={{ left: `${d.x}%`, top: `${d.y}%`, backgroundColor: d.hex }}
          />
        ))}
        <div className="absolute inset-[18%] flex items-center justify-center rounded-full bg-ivory shadow-soft">
          <FaceChart shape="oval" plan={archetypePlan(a)} label="Illustrated face chart wearing The Heiress look" className="w-[62%]" />
        </div>
      </div>
      <p className="label-caps absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-chip bg-ivory px-3 py-1.5 text-espresso shadow-soft">
        {a.title} · {a.name}
      </p>
    </div>
  );
}
