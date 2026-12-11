import Link from "next/link";
import { BeginButton } from "@/components/BeginButton";
import { ColourDrape } from "@/components/ColourDrape";
import { FaceChart } from "@/components/FaceChart";
import { DownloadPdf } from "@/components/DownloadPdf";
import { ForgetReport } from "@/components/ForgetReport";
import { AiPhoto, type AiPhotoKind } from "@/components/AiPhoto";
import { ArchetypeCard } from "@/components/ArchetypeCard";
import { OutfitGuideView } from "@/components/OutfitGuideView";
import { OutfitPhotoPicker } from "@/components/OutfitPhotoPicker";
import { TryOn } from "@/components/TryOn";
import { UpgradeCard } from "@/components/UpgradeCard";
import { OUTFITS } from "@/lib/outfits";
import { AI_PHOTOS_PER_REPORT, PLANS, type PlanKey } from "@/lib/plans";
import type { TryOnData } from "@/lib/face-map";
import { getArchetype } from "@/lib/archetypes";
import { chartLegend, type Report, type Swatch } from "@/lib/report";

const ALL_SECTIONS = [
  ["undertone", "Your undertone"],
  ["season", "Your colour season"],
  ["drape", "You in your colours"],
  ["face", "Your face shape"],
  ["features", "Your features"],
  ["palette", "Your palette"],
  ["looks", "Three makeup looks"],
  ["tryon", "Try it on"],
  ["hair", "Hair: cuts and colour"],
  ["style", "Your outfits"],
  ["shades", "Your shade list"],
  ["rules", "Your golden rules"],
] as const;
type SectionId = (typeof ALL_SECTIONS)[number][0];

function Dot({ swatch, size = "size-12" }: { swatch: Swatch; size?: string }) {
  return (
    <span
      className={`block ${size} shrink-0 rounded-full border border-espresso/10`}
      style={{ backgroundColor: swatch.hex }}
      aria-hidden="true"
    />
  );
}

function SectionHead({
  n,
  id,
  title,
  result,
}: {
  n: number;
  id: string;
  title: string;
  result?: string;
}) {
  return (
    <header>
      <p className="label-caps text-gold-deep">
        {String(n).padStart(2, "0")} · {title}
      </p>
      {result && (
        <h2
          id={id}
          className="mt-3 font-serif text-[40px] font-medium leading-[1.05] sm:text-[48px]"
        >
          {result}
        </h2>
      )}
    </header>
  );
}

export function ReportView({
  report,
  createdAt,
  photo,
  tryOn,
  plan = "signature",
  ai,
  art = null,
}: {
  report: Report;
  createdAt?: string;
  photo?: string;
  tryOn?: TryOnData;
  plan?: PlanKey;
  /** The archetype's character picture, if added. */
  art?: string | null;
  /** Her own report: AI pictures used so far, and what to do when one is made or she upgrades. */
  ai?: {
    reportId: string;
    outfitPhoto?: string;
    onOutfitPhoto: (photo: string | undefined) => void;
    used: { glam: number; outfit: number };
    onUsed: (kind: AiPhotoKind) => void;
    onUpgrade: () => void;
  };
}) {
  const signature = plan === "signature";
  const guide = OUTFITS[report.archetypeSlug];
  const a = getArchetype(report.archetypeSlug);
  if (!a) return null;
  // Reports made before the features reading was added simply skip that section.
  const SECTIONS = ALL_SECTIONS.filter(
    ([id]) => id !== "features" || report.features,
  );
  const num = (id: SectionId) => SECTIONS.findIndex(([s]) => s === id) + 1;
  const sec = "scroll-mt-6 border-t border-line py-14 sm:py-16";

  return (
    <article className="mx-auto max-w-[720px] px-6">
      {/* Cover */}
      <section className="pt-10 pb-14 sm:pt-16" aria-labelledby="report-title">
        <div className="grid items-center gap-8 sm:grid-cols-[1fr_210px]">
          <div className="mx-auto w-[220px] sm:order-2 sm:w-full" data-pdf-card>
            <ArchetypeCard archetype={a} art={art} sizes="220px" priority />
          </div>
          <div>
            <p className="label-caps text-gold-deep">{PLANS[plan].name}</p>
            <h1
              id="report-title"
              className="mt-4 font-serif text-[52px] font-medium leading-none tracking-[-0.01em] sm:text-[72px]"
            >
              {a.title}
            </h1>
            <p className="mt-2 font-serif text-[26px] font-medium leading-tight text-gold-deep sm:text-[30px]">
              {a.name}
            </p>
            <p className="mt-3 font-serif text-[22px] italic leading-snug">
              {a.tagline}
            </p>
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-3 border-y border-line">
          {[
            ["Undertone", report.undertone.result],
            ["Season", report.season.result],
            ["Face shape", report.faceShape.result],
          ].map(([k, v], i) => (
            <div
              key={k}
              className={`py-5 ${i > 0 ? "border-l border-line pl-4" : "pr-4"}`}
            >
              <dt className="label-caps text-taupe">{k}</dt>
              <dd className="mt-2 font-serif text-[22px] leading-tight sm:text-[26px]">
                {v}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 rounded-card border border-line p-5 text-[16px]">
          <p className="label-caps text-gold-deep">
            How {a.title} and {report.season.result} work together
          </p>
          <p className="mt-2">
            <strong className="font-medium">
              {a.title} is {report.isSample ? "her" : "your"} style
            </strong>
            : how {report.isSample ? "she wears" : "you wear"} makeup, hair and
            clothes ({a.intensity.toLowerCase()} intensity,{" "}
            {a.essence.toLowerCase()} shapes).{" "}
            <strong className="font-medium">
              {report.season.result} is {report.isSample ? "her" : "your"}{" "}
              colouring
            </strong>
            : the shades that suit {report.isSample ? "her" : "your"} skin. This
            report uses both: {a.title}&apos;s style, always in{" "}
            {report.season.result} colours.
          </p>
        </div>
        <p className="mt-4 text-[15px] text-taupe">
          {report.isSample
            ? "An AI estimate from photos and answers. This sample shows an illustrative result."
            : "An AI estimate from your photos and answers. If your lighting was off, you can make it again with new photos."}
        </p>
        {createdAt && (
          <p className="mt-1 text-[15px] text-taupe">
            Made{" "}
            {new Date(createdAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        )}

        <DownloadPdf
          report={report}
          plan={plan}
          createdAt={createdAt}
          photo={photo}
          tryOn={tryOn}
          reportId={ai?.reportId}
          className="mt-6"
        />

        {report.note && (
          <figure className="mt-10 rounded-card bg-cream p-6 sm:p-8">
            <figcaption className="label-caps text-espresso">
              {report.isSample ? "A note for her" : "A note for you"}
            </figcaption>
            <blockquote className="mt-3 font-serif text-[22px] italic leading-snug">
              {report.note}
            </blockquote>
          </figure>
        )}

        <nav aria-label="Inside your report" className="mt-10">
          <p className="label-caps text-espresso">Inside</p>
          <ol className="mt-3 grid gap-x-6 sm:grid-cols-2">
            {SECTIONS.map(([id, label], i) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="flex min-h-[44px] items-center gap-3 border-b border-line text-[16px] hover:text-gold-deep"
                >
                  <span className="w-6 font-serif text-[18px] text-gold-deep">
                    {i + 1}
                  </span>
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </section>

      {/* 01 Undertone */}
      <section id="undertone" className={sec}>
        <SectionHead
          n={num("undertone")}
          id="undertone-h"
          title="Your undertone"
          result={report.undertone.result}
        />
        <p className="mt-4 text-[17px]">{report.undertone.summary}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-card border border-line p-6">
            <h3 className="label-caps text-espresso">What we saw</h3>
            <ul className="mt-3 grid gap-2 text-[16px]">
              {report.undertone.signs.map((s) => (
                <li key={s} className="flex gap-3">
                  <span
                    className="mt-[10px] size-[5px] shrink-0 rounded-full bg-gold"
                    aria-hidden="true"
                  />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-card border border-line bg-cream p-6">
            <h3 className="label-caps text-espresso">What it means for you</h3>
            <ul className="mt-3 grid gap-2 text-[16px]">
              {report.undertone.meaning.map((s) => (
                <li key={s} className="flex gap-3">
                  <span
                    className="mt-[10px] size-[5px] shrink-0 rounded-full bg-gold"
                    aria-hidden="true"
                  />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 02 Season */}
      <section id="season" className={sec}>
        <SectionHead
          n={num("season")}
          id="season-h"
          title="Your colour season"
          result={report.season.result}
        />
        <p className="mt-4 text-[17px]">{report.season.summary}</p>
        <dl className="mt-8 grid gap-3 sm:grid-cols-3">
          {report.season.traits.map((t) => (
            <div
              key={t.label}
              className="flex items-baseline justify-between gap-4 rounded-card border border-line px-5 py-4 sm:block"
            >
              <dt className="label-caps text-taupe">{t.label}</dt>
              <dd className="font-serif text-[21px] leading-tight sm:mt-1">
                {t.value}
              </dd>
            </div>
          ))}
        </dl>
        <dl className="mt-6 grid gap-3 text-[16px]">
          <div className="flex flex-wrap gap-x-2">
            <dt className="font-medium">Your best white:</dt>
            <dd>{report.season.bestWhite}</dd>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <dt className="font-medium">Keep away from your face:</dt>
            <dd>{report.season.avoid}</dd>
          </div>
        </dl>
      </section>

      {/* Drape */}
      <section id="drape" className={sec}>
        <SectionHead
          n={num("drape")}
          id="drape-h"
          title="You in your colours"
          result="Your colour drape"
        />
        <p className="mt-4 text-[17px]">
          In a colour session, fabrics are held under your face one by one. Here
          is {report.isSample ? "her" : "your"} photo with
          {report.isSample ? " her" : " your"} best and worst colours.
        </p>
        <ColourDrape
          best={report.drape.best}
          avoid={report.drape.avoid}
          photo={photo}
          shape={report.faceShape.key}
        />
      </section>

      {/* Face shape */}
      <section id="face" className={sec}>
        <SectionHead
          n={num("face")}
          id="face-h"
          title="Your face shape"
          result={report.faceShape.result}
        />
        <p className="mt-4 text-[17px]">{report.faceShape.summary}</p>
        <dl className="mt-8 grid gap-0">
          {report.faceShape.tips.map((t) => (
            <div
              key={t.area}
              className="grid gap-1 border-t border-line py-4 sm:grid-cols-[140px_1fr] sm:gap-6"
            >
              <dt className="label-caps pt-1 text-gold-deep">{t.area}</dt>
              <dd className="text-[16px]">{t.tip}</dd>
            </div>
          ))}
        </dl>
      </section>

      {report.features && (
        <section id="features" className={sec}>
          <SectionHead
            n={num("features")}
            id="features-h"
            title="Your features"
            result="Eyes, lips, brows"
          />
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-[16px]">
            <div className="flex gap-2">
              <dt className="text-taupe">Eye colour</dt>
              <dd className="font-medium">{report.features.eyeColour}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-taupe">Hair colour</dt>
              <dd className="font-medium">{report.features.hairColour}</dd>
            </div>
          </dl>
          <div className="mt-8 grid gap-5">
            {report.features.readings.map((r) => (
              <div
                key={r.label}
                className="rounded-card border border-line p-6"
              >
                <p className="label-caps text-gold-deep">{r.label}</p>
                <h3 className="mt-2 font-serif text-[26px] font-medium leading-tight">
                  {r.result}
                </h3>
                <p className="mt-2 text-[16px]">{r.summary}</p>
                <ul className="mt-4 grid gap-2 border-t border-line pt-4 text-[16px]">
                  {r.tips.map((t) => (
                    <li key={t} className="flex gap-3">
                      <span
                        className="mt-[10px] size-[5px] shrink-0 rounded-full bg-gold"
                        aria-hidden="true"
                      />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Palette */}
      <section id="palette" className={sec}>
        <SectionHead
          n={num("palette")}
          id="palette-h"
          title="Your palette"
          result="12 colours that are yours"
        />
        <p className="mt-4 text-[17px]">
          Wear these near your face: in clothes, scarves, lipstick and nails.
          Neutrals build the wardrobe, signatures make it you, statements are
          for the moments you want to be remembered.
        </p>
        <div className="mt-8 grid gap-8">
          {report.palette.map((g) => (
            <div key={g.group}>
              <h3 className="label-caps text-espresso">{g.group}</h3>
              <ul className="mt-4 grid grid-cols-4 gap-3">
                {g.colours.map((c) => (
                  <li
                    key={c.name}
                    className="flex flex-col items-center gap-2 text-center"
                  >
                    <Dot swatch={c} size="size-14 sm:size-16" />
                    <span className="text-[14px] leading-tight">{c.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-card border border-line p-6">
          <h3 className="label-caps text-espresso">
            Colours to keep away from your face
          </h3>
          <ul className="mt-4 flex flex-wrap gap-6">
            {report.avoidColours.map((c) => (
              <li key={c.name} className="flex items-center gap-3 text-[15px]">
                <Dot swatch={c} size="size-8" />
                {c.name}
              </li>
            ))}
          </ul>
          <h3 className="label-caps mt-6 text-espresso">Your metals</h3>
          <p className="mt-2 text-[16px]">{report.metals.best.join(" · ")}</p>
          <p className="mt-1 text-[15px] text-taupe">{report.metals.note}</p>
        </div>
      </section>

      {/* 05 Looks */}
      <section id="looks" className={sec}>
        <SectionHead
          n={num("looks")}
          id="looks-h"
          title="Three makeup looks"
          result="From everyday to evening"
        />
        <p className="mt-4 text-[17px]">{report.looksIntro}</p>
        <div className="mt-8 grid gap-5">
          {report.looks.map((look, i) => (
            <div
              key={look.name}
              className="rounded-card border border-line bg-cream p-6 shadow-soft sm:p-8"
            >
              <p className="label-caps text-espresso/80">
                Look {i + 1} · {look.time}
              </p>
              <h3 className="mt-2 font-serif text-[30px] font-medium leading-tight">
                {look.name}
              </h3>
              <p className="mt-1 text-[15px] text-espresso/80">
                {look.occasion}
              </p>
              <div className="mt-6 grid items-center gap-6 sm:grid-cols-[200px_1fr]">
                <div className="mx-auto w-[230px] rounded-card bg-ivory p-3 sm:w-[200px]">
                  <FaceChart
                    shape={report.faceShape.key}
                    plan={look.chart}
                    label={`Face chart for ${look.name}`}
                  />
                </div>
                <div>
                  <p className="label-caps text-espresso">Where it goes</p>
                  <ul className="mt-3 grid gap-1.5 text-[15px]">
                    {chartLegend(look.chart).map(([zone, hex]) => (
                      <li key={zone} className="flex items-center gap-2.5">
                        <span
                          className="size-3.5 shrink-0 rounded-full border border-espresso/10"
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                        {zone}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <ul
                className="mt-6 flex flex-wrap gap-x-5 gap-y-3"
                aria-label="Key shades"
              >
                {look.shades.map((s) => (
                  <li
                    key={s.name}
                    className="flex items-center gap-2 text-[14px]"
                  >
                    <Dot swatch={s} size="size-7" />
                    {s.name}
                  </li>
                ))}
              </ul>
              <ol className="mt-6 grid gap-3 border-t border-line pt-6">
                {look.steps.map((step, k) => (
                  <li key={k} className="grid grid-cols-[28px_1fr] text-[16px]">
                    <span
                      className="font-serif text-[18px] leading-[1.4] text-gold-deep"
                      aria-hidden="true"
                    >
                      {k + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* Try it on */}
      <section id="tryon" className={sec}>
        <SectionHead
          n={num("tryon")}
          id="tryon-h"
          title="Try it on"
          result={report.isSample ? "Her looks, on her" : "Your looks, on you"}
        />
        {report.isSample ? (
          <>
            <p className="mt-4 text-[17px]">
              In a personal report, each look is painted onto your own selfie:
              liner shaped for your eyes, lips in your shades, blush placed for
              your face shape. Drag to compare before and after, and tap to
              switch shades.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              <figure className="rounded-card bg-cream p-4">
                <FaceChart shape={report.faceShape.key} label="Before" />
                <figcaption className="mt-2 text-center text-[14px] text-espresso">
                  Before
                </figcaption>
              </figure>
              <figure className="rounded-card bg-cream p-4">
                <FaceChart
                  shape={report.faceShape.key}
                  plan={report.looks[2].chart}
                  label={`After: ${report.looks[2].name}`}
                />
                <figcaption className="mt-2 text-center text-[14px] text-espresso">
                  After · {report.looks[2].name}
                </figcaption>
              </figure>
            </div>
          </>
        ) : tryOn ? (
          <>
            <p className="mt-4 text-[17px]">
              Each look painted onto your photo: liner shaped for your eyes,
              lips in your shades, blush placed for your face shape.
            </p>
            <TryOn
              report={report}
              data={tryOn}
              glam={
                signature && ai
                  ? {
                      remaining: Math.max(
                        0,
                        AI_PHOTOS_PER_REPORT - ai.used.glam,
                      ),
                      onUsed: () => ai.onUsed("glam"),
                      reportId: ai.reportId,
                    }
                  : undefined
              }
            />
            {!signature && (
              <UpgradeCard
                title="See yourself in full glam"
                body={`A photo-real picture of you wearing each look, made by AI from your selfie. ${AI_PHOTOS_PER_REPORT} pictures included.`}
                onUpgrade={ai?.onUpgrade}
              />
            )}
          </>
        ) : (
          <div className="mt-6 rounded-card border border-line p-6">
            <p className="text-[17px]">
              We couldn&apos;t map your face clearly enough in this photo to try
              the looks on. A front-facing selfie in daylight, with your hair
              off your face, works best.
            </p>
            <Link
              href={`/report/create?archetype=${a.slug}`}
              className="mt-4 inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4"
            >
              Make it again with a new photo
            </Link>
          </div>
        )}
      </section>

      {/* 06 Hair */}
      <section id="hair" className={sec}>
        <SectionHead
          n={num("hair")}
          id="hair-h"
          title="Hair: cuts and colour"
          result="Three hairstyles for you"
        />
        <p className="mt-4 text-[17px]">{report.hairNote}</p>
        <div className="mt-8 grid gap-5">
          {report.hairstyles.map((h) => (
            <div key={h.name} className="rounded-card border border-line p-6">
              <h3 className="font-serif text-[26px] font-medium leading-tight">
                {h.name}
              </h3>
              <p className="mt-2 text-[16px]">{h.why}</p>
              <p className="label-caps mt-5 text-gold-deep">Ask your stylist</p>
              <p className="mt-1 font-serif text-[19px] italic leading-snug">
                “{h.askYourStylist}”
              </p>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <h3 className="label-caps text-espresso">Your best hair colours</h3>
          <ul className="mt-4 grid grid-cols-4 gap-3">
            {report.hairColour.best.map((c) => (
              <li
                key={c.name}
                className="flex flex-col items-center gap-2 text-center text-[14px]"
              >
                <Dot swatch={c} />
                {c.name}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[15px] text-taupe">
            Skip: {report.hairColour.avoid}
          </p>
        </div>
      </section>

      {/* Outfits */}
      <section id="style" className={sec}>
        <SectionHead
          n={num("style")}
          id="style-h"
          title="Your outfits"
          result={`Dressing ${a.title}`}
        />
        {signature && guide ? (
          <>
            <OutfitGuideView guide={guide} report={report} />
            {report.isSample ? (
              <p className="mt-8 rounded-card border border-line p-6 text-[16px]">
                In a Signature report, you also get {AI_PHOTOS_PER_REPORT} AI
                pictures of yourself dressed in this style and your colours,
                made from your own selfie.
              </p>
            ) : (
              tryOn &&
              ai && (
                <>
                  <OutfitPhotoPicker
                    current={ai.outfitPhoto}
                    onPick={ai.onOutfitPhoto}
                  />
                  <AiPhoto
                    kind="outfit"
                    photo={ai.outfitPhoto ?? tryOn.photo}
                    subject={`dressed as ${a.title}`}
                    eyebrow="Your outfit photo"
                    title={`You, dressed as ${a.title}.`}
                    body="Our AI stylist dresses you in your archetype's signature look, in your own colours. Your face stays your face."
                    payload={{
                      archetype: a.slug,
                      colours: report.palette
                        .flatMap((g) => g.colours)
                        .slice(0, 6),
                      metal: report.metals.best[0].replace(/[^A-Za-z' -]/g, ""),
                      waistUp: Boolean(ai.outfitPhoto),
                    }}
                    remaining={Math.max(
                      0,
                      AI_PHOTOS_PER_REPORT - ai.used.outfit,
                    )}
                    onUsed={() => ai.onUsed("outfit")}
                    reportId={ai.reportId}
                  />
                </>
              )
            )}
          </>
        ) : (
          <UpgradeCard
            title="Dress like your archetype"
            body={`Your outfit style guide (shapes, necklines, fabrics and key pieces in your colours), plus ${AI_PHOTOS_PER_REPORT} AI pictures of you wearing it.`}
            onUpgrade={ai?.onUpgrade}
          />
        )}
      </section>

      {/* 07 Shades */}
      <section id="shades" className={sec}>
        <SectionHead
          n={num("shades")}
          id="shades-h"
          title="Your shade list"
          result="Take this shopping"
        />
        <p className="mt-4 text-[17px]">
          Screenshot this list, or open it at the beauty counter.
        </p>
        <dl className="mt-8">
          {report.shades.map((r) => (
            <div
              key={r.category}
              className="grid gap-1 border-t border-line py-4 sm:grid-cols-[150px_1fr] sm:gap-6"
            >
              <dt className="label-caps pt-1 text-gold-deep">{r.category}</dt>
              <dd>
                <p className="font-serif text-[20px] leading-snug">{r.shade}</p>
                <p className="mt-1 text-[15px] text-taupe">
                  {r.finish} · {r.tip}
                </p>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 08 Rules */}
      <section id="rules" className={sec}>
        <SectionHead
          n={num("rules")}
          id="rules-h"
          title="Your golden rules"
          result="If you remember one page, make it this one"
        />
        <ol className="mt-8 grid gap-6">
          {report.rules.map((r, i) => (
            <li key={r.title} className="grid grid-cols-[40px_1fr]">
              <span
                className="font-serif text-[30px] leading-none text-gold-deep"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="font-serif text-[24px] font-semibold leading-tight">
                  {r.title}
                </h3>
                <p className="mt-1 text-[16px]">{r.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {!report.isSample && (
        <section className="border-t border-line py-14 text-center">
          <p className="label-caps text-gold-deep">Keep it close</p>
          <h2 className="mt-3 font-serif text-[36px] font-medium leading-tight text-balance">
            Your report is saved in this browser.
          </h2>
          <p className="mx-auto mt-3 max-w-[42ch] text-[17px] text-taupe">
            Bookmark this page to come back. Archelle never stored your photos;
            the copies in your report live only on this device.
          </p>
          <div className="mt-8 flex flex-col items-center gap-2">
            <Link
              href={`/report/create?archetype=${a.slug}`}
              className="inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4"
            >
              Make it again with new photos
            </Link>
            <Link
              href={`/result/${a.slug}`}
              className="inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4"
            >
              Back to your archetype
            </Link>
            <DownloadPdf
              report={report}
              plan={plan}
              createdAt={createdAt}
              photo={photo}
              tryOn={tryOn}
              reportId={ai?.reportId}
              className="my-2"
            />
            <ForgetReport />
          </div>
        </section>
      )}

      {report.isSample && (
        <section className="border-t border-line py-14 text-center">
          <p className="label-caps text-gold-deep">Your turn</p>
          <h2 className="mt-3 font-serif text-[36px] font-medium leading-tight text-balance">
            Your own report, made from your photos.
          </h2>
          <p className="mx-auto mt-3 max-w-[40ch] text-[17px] text-taupe">
            Start with the free quiz to find your archetype, then add a selfie.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 [&>div]:items-center">
            <BeginButton />
            <Link
              href={`/result/${a.slug}`}
              className="inline-flex min-h-[48px] items-center text-[16px] text-gold-deep underline underline-offset-4"
            >
              See the free {a.title} result
            </Link>
          </div>
        </section>
      )}
    </article>
  );
}
