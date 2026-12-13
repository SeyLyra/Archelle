import { outfitFormulas } from "@/lib/outfit-formulas";
import type { OutfitGuide } from "@/lib/outfits";
import { swatchStyle } from "@/lib/swatch-style";
import type { Report } from "@/lib/report";

/** The written outfit guide: shapes, necklines, fabrics, pieces, in her own colours. */
export function OutfitGuideView({ guide, report, photoShown }: { guide: OutfitGuide; report: Report; photoShown?: boolean }) {
  const accents = report.palette.find((g) => g.group === "Statement")?.colours ?? [];
  const list = (xs: string[]) => xs.join(", ").replace(/, ([^,]*)$/, " and $1");
  const colours = [...(report.palette.find((g) => g.group === "Neutrals")?.colours ?? []), ...(report.palette.find((g) => g.group === "Signature")?.colours ?? [])];
  const formulas = outfitFormulas(report);
  const rows: [string, string[]][] = [
    ["Shapes", guide.silhouettes],
    ["Necklines", guide.necklines],
    ["Fabrics", guide.fabrics],
  ];

  return (
    <div className="mt-6">
      <p className="font-serif text-[22px] italic leading-snug">{guide.summary}</p>

      <dl className="mt-8">
        {rows.map(([label, items]) => (
          <div key={label} className="grid gap-2 border-t border-line py-4 sm:grid-cols-[150px_1fr] sm:gap-6">
            <dt className="label-caps pt-1 text-gold-deep">{label}</dt>
            <dd className="flex flex-wrap gap-2">
              {items.map((t) => (
                <span key={t} className="rounded-chip border border-line px-3 py-1.5 text-[15px]">
                  {t}
                </span>
              ))}
            </dd>
          </div>
        ))}
        <div className="grid gap-2 border-t border-line py-4 sm:grid-cols-[150px_1fr] sm:gap-6">
          <dt className="label-caps pt-1 text-gold-deep">Wear these colours</dt>
          <dd>
            <ul className="flex flex-wrap gap-3">
              {colours.map((c) => (
                <li key={c.name} className="flex items-center gap-2 text-[15px]">
                  <span className="size-6 rounded-full border border-espresso/10" style={swatchStyle(c.hex)} aria-hidden="true" />
                  {c.name}
                </li>
              ))}
            </ul>
            {accents.length > 0 && (
              <p className="mt-3 text-[15px] text-espresso/80">
                Save {list(accents.map((c) => c.name.toLowerCase()))} for one statement piece at a time (a top, a bag or
                shoes), or for nails and evening.
              </p>
            )}
          </dd>
        </div>
        <div className="grid gap-2 border-t border-line py-4 sm:grid-cols-[150px_1fr] sm:gap-6">
          <dt className="label-caps pt-1 text-gold-deep">Jewellery</dt>
          <dd className="text-[16px]">
            {guide.jewellery} Best metals for you: {report.metals.best.join(", ").toLowerCase()}.
          </dd>
        </div>
      </dl>

      <div className="mt-6 rounded-card bg-cream p-6">
        <h3 className="label-caps text-espresso">Your key pieces</h3>
        <ul className="mt-3 grid gap-2 text-[16px]">
          {guide.pieces.map((p, i) => (
            <li key={p} className="flex gap-3">
              <span className="mt-[11px] h-px w-3 shrink-0 bg-gold-deep" aria-hidden="true" />
              <span>
                {p}
                {photoShown && guide.photo.includes(i) && <span className="label-caps ml-2 text-gold-deep">In your photo</span>}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] text-espresso">Skip: {guide.skip}</p>
      </div>

      {formulas.length > 0 && (
        <div className="mt-10">
          <h3 className="font-serif text-[26px] font-medium leading-tight">{formulas.length} outfits for your real week</h3>
          <p className="mt-1 text-[15px] text-taupe">
            {report.life?.style === "modest"
              ? "Colour combinations from your palette, already in longer cuts with a scarf or hijab near your face."
              : "Colour combinations from your palette. Want more coverage? Each one has a layer in your colours."}
          </p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {formulas.map((f) => (
              <li key={f.name} className="rounded-card border border-line p-5" data-pdf-keep>
                <p className="label-caps text-gold-deep">{f.occasion}</p>
                <p className="mt-1 font-serif text-[22px] font-medium leading-tight">{f.name}</p>
                <ul className="mt-3 grid gap-2 text-[15px]">
                  {f.pieces.map((p) => (
                    <li key={p.item} className="flex items-center gap-3">
                      <span className="size-5 shrink-0 rounded-full border border-espresso/10" style={swatchStyle(p.colour.hex)} aria-hidden="true" />
                      <span>
                        {p.colour.name} {p.item}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex items-center gap-3 border-t border-line pt-3 text-[14px]">
                  <span className="size-4 shrink-0 rounded-full border border-espresso/10" style={swatchStyle(f.layer.colour.hex)} aria-hidden="true" />
                  <span>
                    <span className="label-caps mr-2 text-gold-deep">More covered</span>
                    + {f.layer.colour.name} {f.layer.item}
                  </span>
                </p>
                <p className="mt-2 text-[14px] text-taupe">{f.note}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {report.lifeTips && (
        <div className="mt-6 rounded-card border border-line p-6" data-pdf-keep>
          <h3 className="label-caps text-espresso">Made for your real life</h3>
          <dl className="mt-3 grid gap-3 text-[16px]">
            {report.lifeTips.map((t) => (
              <div key={t.label} className="grid gap-1 sm:grid-cols-[130px_1fr] sm:gap-4">
                <dt className="label-caps pt-1 text-gold-deep">{t.label}</dt>
                <dd>{t.tip}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
