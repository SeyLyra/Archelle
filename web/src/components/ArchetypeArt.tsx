import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { TarotCard } from "@/components/TarotCard";
import type { Archetype } from "@/lib/archetypes";

const DIR = path.join(process.cwd(), "public", "images", "archetypes");
const EXTENSIONS = ["webp", "jpg", "jpeg", "png"];

/** The character portrait from public/images/archetypes/<slug>.<ext>, if it has been added. */
function portraitFor(slug: string): string | null {
  for (const ext of EXTENSIONS) {
    if (fs.existsSync(path.join(DIR, `${slug}.${ext}`))) return `/images/archetypes/${slug}.${ext}`;
  }
  return null;
}

/** Shows the archetype's character portrait, or the tarot card until a portrait is added. */
export function ArchetypeArt({
  archetype,
  sizes,
  priority,
  className = "",
}: {
  archetype: Archetype;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const src = portraitFor(archetype.slug);
  if (!src) return <TarotCard archetype={archetype} className={`rounded-card shadow-soft ${className}`} />;
  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-card bg-cream shadow-soft ${className}`}>
      <Image
        src={src}
        alt={`${archetype.title}, the ${archetype.name} character`}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
      <div className="pointer-events-none absolute inset-2 rounded-chip border border-gold/70" aria-hidden="true" />
    </div>
  );
}
