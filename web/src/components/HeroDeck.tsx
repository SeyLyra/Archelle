import Image from "next/image";
import { archetypePlan } from "@/components/ArchetypePlate";
import { artFor } from "@/components/ArchetypeArt";
import { FaceChart } from "@/components/FaceChart";
import { getArchetype } from "@/lib/archetypes";

const FAN = [
  { slug: "porcelain-rose", style: "rotate-[-11deg] -translate-x-[40%] translate-y-[4%]" },
  { slug: "velvet-siren", style: "rotate-[11deg] translate-x-[40%] translate-y-[4%]" },
  { slug: "champagne-classic", style: "z-10" },
];

/** Opening visual: three archetype cards fanned out, The Heiress in front. */
export function HeroDeck({ className = "" }: { className?: string }) {
  const cards = FAN.map((f) => ({ ...f, a: getArchetype(f.slug)!, art: artFor(f.slug) }));

  // Before the card pictures exist, fall back to the face chart.
  if (cards.some((c) => !c.art)) {
    const a = getArchetype("champagne-classic")!;
    return (
      <div className={`relative flex items-center justify-center overflow-hidden bg-cream ${className}`}>
        <div className="flex aspect-square h-[70%] items-center justify-center rounded-full bg-ivory shadow-soft">
          <FaceChart shape="oval" plan={archetypePlan(a)} label="Illustrated face chart wearing The Heiress look" className="w-[62%]" />
        </div>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-cream ${className}`}>
      <div className="relative aspect-[2/3] h-[76%] max-h-[520px]">
        {cards.map((c) => (
          <div
            key={c.slug}
            className={`absolute inset-0 overflow-hidden rounded-[4%/2.7%] shadow-[0_14px_34px_rgba(43,36,32,0.28)] ${c.style}`}
          >
            <Image
              src={c.art!}
              alt={c.slug === "champagne-classic" ? `${c.a.title} card: ${c.a.name}` : ""}
              fill
              sizes="(min-width: 1024px) 360px, 240px"
              priority
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
