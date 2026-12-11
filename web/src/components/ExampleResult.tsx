import Link from "next/link";
import { ArchetypeArt } from "@/components/ArchetypeArt";
import { getArchetype } from "@/lib/archetypes";

/** A real result from the data file, shown so visitors see what they will get. */
export function ExampleResult({ slug }: { slug: string }) {
  const a = getArchetype(slug);
  if (!a) return null;
  const keys = a.makeup.replace(/\.$/, "").split(/,\s*/);

  return (
    <figure className="overflow-hidden rounded-card border border-line bg-ivory shadow-soft">
      <figcaption className="flex items-center justify-between border-b border-line px-6 py-4 sm:px-8">
        <span className="label-caps whitespace-nowrap text-espresso">Example result</span>
        <span className="label-caps whitespace-nowrap rounded-chip border border-line px-2 py-1 text-taupe">
          {a.intensity} · {a.essence}
        </span>
      </figcaption>

      <div className="grid grid-cols-[96px_1fr] items-center gap-5 px-6 pt-6 sm:grid-cols-[120px_1fr] sm:gap-6 sm:px-8 sm:pt-8">
        <ArchetypeArt archetype={a} sizes="120px" />
        <div>
          <p className="font-serif text-[36px] font-medium leading-[1] sm:text-[44px]">{a.title}</p>
          <p className="label-caps mt-3 text-gold-deep">{a.name}</p>
          <p className="mt-3 font-serif text-[19px] italic leading-snug">{a.tagline}</p>
        </div>
      </div>

      <div className="px-6 pt-8 sm:px-8">
        <p className="label-caps text-espresso">Your palette</p>
        <ul className="mt-3 grid grid-cols-3 overflow-hidden rounded-chip border border-espresso/10" aria-label={`${a.name} palette`}>
          {a.palette.map((hex) => (
            <li key={hex} className="h-16 sm:h-20" style={{ backgroundColor: hex }}>
              <span className="sr-only">{hex}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 grid gap-6 border-t border-line bg-cream px-6 py-6 sm:grid-cols-[1.4fr_1fr] sm:px-8">
        <div>
          <p className="label-caps text-espresso">Makeup keys</p>
          <ul className="mt-3 grid gap-2 text-[15px] leading-snug">
            {keys.map((k) => (
              <li key={k} className="flex gap-3">
                <span aria-hidden="true" className="mt-[9px] h-px w-3 shrink-0 bg-gold" />
                <span>{k.charAt(0).toUpperCase() + k.slice(1)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label-caps text-espresso">Signature lip</p>
          <p className="mt-2 font-serif text-[24px] italic leading-tight">{a.signatureLip}</p>
        </div>
      </div>

      <div className="border-t border-line px-6 py-4 sm:px-8">
        <Link
          href="/report/sample"
          className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-medium underline decoration-gold underline-offset-4 hover:decoration-espresso"
        >
          See a full sample report <span aria-hidden="true">→</span>
        </Link>
      </div>
    </figure>
  );
}
