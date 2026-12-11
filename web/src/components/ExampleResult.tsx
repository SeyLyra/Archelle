import { getArchetype } from "@/lib/archetypes";

/** A real result from the data file, shown so visitors see what they will get. */
export function ExampleResult({ slug }: { slug: string }) {
  const a = getArchetype(slug);
  if (!a) return null;

  return (
    <figure className="rounded-card border border-line bg-cream p-6 shadow-soft sm:p-8">
      <figcaption className="label-caps text-espresso">Example result</figcaption>
      <p className="mt-6 font-serif text-[36px] font-medium leading-[1.05] sm:text-[44px]">
        {a.title}
      </p>
      <p className="mt-1 font-serif text-[22px] font-medium leading-tight">{a.name}</p>
      <p className="mt-2 font-serif text-[20px] italic leading-snug">{a.tagline}</p>

      <ul className="mt-6 flex gap-3" aria-label={`${a.name} palette`}>
        {a.palette.map((hex) => (
          <li
            key={hex}
            className="size-10 rounded-full border border-espresso/10"
            style={{ backgroundColor: hex }}
          >
            <span className="sr-only">{hex}</span>
          </li>
        ))}
      </ul>

      <dl className="mt-6 grid gap-4 border-t border-line pt-6 text-[15px] leading-normal">
        <div>
          <dt className="label-caps text-espresso">Makeup keys</dt>
          <dd className="mt-1">{a.makeup}</dd>
        </div>
        <div>
          <dt className="label-caps text-espresso">Signature lip</dt>
          <dd className="mt-1">{a.signatureLip}</dd>
        </div>
      </dl>
    </figure>
  );
}
