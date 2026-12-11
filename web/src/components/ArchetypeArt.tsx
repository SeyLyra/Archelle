import fs from "node:fs";
import path from "node:path";
import { ArchetypeCard } from "@/components/ArchetypeCard";
import { ARCHETYPES, type Archetype } from "@/lib/archetypes";

const DIR = path.join(process.cwd(), "public", "images", "archetypes");
const EXTENSIONS = ["webp", "jpg", "jpeg", "png"];

/** The character art from public/images/archetypes/<slug>.<ext>, if it has been added. */
export function artFor(slug: string): string | null {
  for (const ext of EXTENSIONS) {
    if (fs.existsSync(path.join(DIR, `${slug}.${ext}`))) return `/images/archetypes/${slug}.${ext}`;
  }
  return null;
}

/** Every archetype's art path (or null), for client pages that can't read files. */
export function allArt(): Record<string, string | null> {
  return Object.fromEntries(ARCHETYPES.map((a) => [a.slug, artFor(a.slug)]));
}

/** Server wrapper: the collector card with its character art looked up on disk. */
export function ArchetypeArt(props: { archetype: Archetype; sizes: string; priority?: boolean; className?: string }) {
  return <ArchetypeCard {...props} art={artFor(props.archetype.slug)} />;
}
