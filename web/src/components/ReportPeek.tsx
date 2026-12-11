import Link from "next/link";
import { FaceChart } from "@/components/FaceChart";
import { SAMPLE_REPORT } from "@/lib/report";

/** Landing-page peek at what the personal report adds, drawn from the real sample report. */
export function ReportPeek() {
  const r = SAMPLE_REPORT;
  const look = r.looks[2];
  const best = r.drape.best.slice(0, 4);

  const tiles = [
    {
      title: "Colours on your face",
      body: "Your best shades held up against your own selfie, and the ones that dim you.",
      art: (
        <div className="grid grid-cols-2 gap-2">
          {best.map((c) => (
            <div key={c.hex} className="flex aspect-square items-center justify-center rounded-chip" style={{ backgroundColor: c.hex }}>
              <div className="w-[58%] overflow-hidden rounded-full bg-ivory">
                <FaceChart shape={r.faceShape.key} label="" />
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Face charts for every look",
      body: "Where blush, liner and highlight go, worked out for your face shape and eyes.",
      art: <FaceChart shape={r.faceShape.key} plan={look.chart} label={`Face chart: ${look.name}`} className="mx-auto max-w-[180px]" />,
    },
    {
      title: "Try it on yourself",
      body: "Each look painted onto your photo, plus a photo-real full-glam picture made by AI.",
      art: (
        <div className="grid grid-cols-2 gap-2">
          <FaceChart shape={r.faceShape.key} label="Before" />
          <FaceChart shape={r.faceShape.key} plan={look.chart} label={`After: ${look.name}`} />
        </div>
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
              <div className="flex min-h-[200px] items-center justify-center">{t.art}</div>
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
