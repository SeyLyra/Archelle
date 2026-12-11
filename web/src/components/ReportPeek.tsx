import Link from "next/link";
import { artFor } from "@/components/ArchetypeArt";
import { SAMPLE_REPORT } from "@/lib/report";

/** Landing-page peek at what the personal report adds, drawn from the real sample report. */
export function ReportPeek() {
  const r = SAMPLE_REPORT;
  const best = r.drape.best.slice(0, 4);
  const art = artFor(r.archetypeSlug);
  const shades = r.shades.filter((s) => ["Blush", "Lips: everyday", "Lips: statement", "Eyeliner"].includes(s.category));

  const tiles = [
    {
      title: "Colours on your face",
      body: "Your best shades held up against your own selfie, and the ones that dim you.",
      art: (
        <div className="grid w-full grid-cols-2 gap-2">
          {best.map((c) => (
            <div key={c.hex} className="flex aspect-square items-center justify-center rounded-chip" style={{ backgroundColor: c.hex }}>
              {art ? (
                <div
                  className="aspect-square w-[62%] rounded-full shadow-soft ring-2 ring-ivory/70"
                  style={{ backgroundImage: `url(${art})`, backgroundSize: "266.7% auto", backgroundPosition: "50% 22%" }}
                  aria-hidden="true"
                />
              ) : (
                <div className="aspect-square w-[58%] rounded-full bg-ivory" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Three looks, in your shades",
      body: "From everyday to evening, with steps and placement worked out for your face shape and eyes.",
      art: (
        <ol className="w-full divide-y divide-line">
          {r.looks.map((l, i) => (
            <li key={l.name} className="flex items-center gap-4 py-3">
              <span className="w-4 font-serif text-[22px] text-gold-deep">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-[20px] leading-tight">{l.name}</span>
                <span className="block truncate text-[13px] text-taupe">{l.occasion}</span>
              </span>
              <span className="flex -space-x-1.5" aria-hidden="true">
                {l.shades.slice(0, 3).map((s) => (
                  <span key={s.hex} className="size-6 rounded-full border-2 border-ivory" style={{ backgroundColor: s.hex }} />
                ))}
              </span>
            </li>
          ))}
        </ol>
      ),
    },
    {
      title: "Take it shopping",
      body: "The exact shades to look for, plus each look tried on your own photo.",
      art: (
        <dl className="w-full divide-y divide-line">
          {shades.map((s) => (
            <div key={s.category} className="py-3">
              <dt className="label-caps text-taupe">{s.category}</dt>
              <dd className="mt-1 font-serif text-[19px] leading-tight">{s.shade}</dd>
            </div>
          ))}
        </dl>
      ),
    },
  ];

  return (
    <section aria-labelledby="peek" className="border-t border-line bg-cream">
      <div className="mx-auto max-w-[1200px] px-6 py-16 sm:px-12 lg:py-24">
        <p className="label-caps text-espresso">Your personal report</p>
        <h2 id="peek" className="mt-3 max-w-[18ch] font-serif text-[36px] font-medium leading-[1.1] sm:text-[44px]">
          Then go deeper, with your own photo.
        </h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {tiles.map((t) => (
            <li key={t.title} className="flex flex-col rounded-card border border-line bg-ivory p-6">
              <div className="flex min-h-[220px] items-center justify-center">{t.art}</div>
              <h3 className="mt-6 font-serif text-[24px] font-semibold leading-tight">{t.title}</h3>
              <p className="mt-2 text-[16px] text-taupe">{t.body}</p>
            </li>
          ))}
        </ul>
        <Link
          href="/report/sample"
          className="mt-8 inline-flex min-h-[44px] items-center gap-2 text-[15px] font-medium underline decoration-gold underline-offset-4 hover:decoration-espresso"
        >
          Look through a sample report <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
