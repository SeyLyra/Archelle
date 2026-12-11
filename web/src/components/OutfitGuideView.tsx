import type { OutfitGuide } from "@/lib/outfits";
import type { Report } from "@/lib/report";

/** The written outfit guide: shapes, necklines, fabrics, pieces, in her own colours. */
export function OutfitGuideView({ guide, report }: { guide: OutfitGuide; report: Report }) {
  const colours = [...(report.palette.find((g) => g.group === "Neutrals")?.colours ?? []), ...(report.palette.find((g) => g.group === "Signature")?.colours ?? [])];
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
                  <span className="size-6 rounded-full border border-espresso/10" style={{ backgroundColor: c.hex }} aria-hidden="true" />
                  {c.name}
                </li>
              ))}
            </ul>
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
          {guide.pieces.map((p) => (
            <li key={p} className="flex gap-3">
              <span className="mt-[11px] h-px w-3 shrink-0 bg-gold-deep" aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] text-espresso">Skip: {guide.skip}</p>
      </div>
    </div>
  );
}
