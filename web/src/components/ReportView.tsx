import Link from "next/link";
import { swatchStyle } from "@/lib/swatch-style";
import { BeginButton } from "@/components/BeginButton";
import { ColourDrape, DrapePortrait } from "@/components/ColourDrape";
import { LookPhoto } from "@/components/LookPhoto";
import { DownloadPdf } from "@/components/DownloadPdf";
import { ForgetReport } from "@/components/ForgetReport";
import type { AiPhotoKind } from "@/components/AiPhoto";
import { ArchetypeCard } from "@/components/ArchetypeCard";
import { OutfitGuideView } from "@/components/OutfitGuideView";
import { PdfCapture } from "@/components/PdfCapture";
import { QuickCard } from "@/components/QuickCard";
import { FirstTen } from "@/components/FirstTen";
import { EmailReport } from "@/components/EmailReport";
import { FaceCrop, LookGuide, LookSteps } from "@/components/LookGuide";
import type { FaceArea } from "@/lib/report";
import type { Standout } from "@/lib/report-features";

import { ProductPalette } from "@/components/ProductPalette";
import { FRAMES_AND_EARRINGS } from "@/lib/report-library";
import { Wallpaper } from "@/components/Wallpaper";
import { EmailSummary } from "@/components/EmailSummary";
import { OutfitMakeover } from "@/components/OutfitMakeover";
import { TryOn } from "@/components/TryOn";
import { UpgradeCard } from "@/components/UpgradeCard";
import { OUTFITS } from "@/lib/outfits";
import { PLANS, type PlanKey } from "@/lib/plans";
import type { TryOnData } from "@/lib/face-map";
import { getArchetype } from "@/lib/archetypes";
import { AFFILIATE_NOTE, MARKET_LABEL, TIER_LABEL } from "@/lib/affiliate";
import { FoundationTest } from "@/components/FoundationTest";
import { archetypeSeasonLines } from "@/lib/colour-advice";
import { type Report, type Swatch } from "@/lib/report";

const STANDOUT_AREA: Record<Standout, FaceArea> = {
  eyes: "eyes",
  cheekbones: "cheeks",
  lips: "lips",
  brows: "brows",
  jawline: "jaw",
  skin: "skin",
};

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
  ["card", "Your quick card"],
] as const;
type SectionId = (typeof ALL_SECTIONS)[number][0];

function Dot({ swatch, size = "size-12" }: { swatch: Swatch; size?: string }) {
  return (
    <span
      className={`block ${size} shrink-0 rounded-full border border-espresso/10`}
      style={swatchStyle(swatch.hex)}
      aria-hidden="true"
    />
  );
}

/** One line that opens each chapter by answering the question the reader has right now, so the report reads as one story. */
const BRIDGES: Record<string, string> = {
  undertone: "It all starts under the skin: warm, cool, or somewhere in between?",
  season: "The undertone sets the temperature. Next: how light, deep, soft or clear?",
  drape: "That's the theory. Does it really show on a face?",
  face: "Colour, sorted. Now shape: where do blush, contour and frames go?",
  features: "Closer still: eyes, cheekbones, nose, lips and jaw, one at a time.",
  palette: "So which colours, exactly? Here are the twelve.",
  looks: "How does a palette become makeup for real days?",
  tryon: "Curious how it looks on your own face?",
  hair: "The face is done. Now the frame around it.",
  style: "And below the chin: what to wear with all of it.",
  shades: "Ready to shop? These are the shades to ask for, so nothing ends up unused in a drawer.",
  rules: "Too much to remember? It all comes down to a few rules.",
  card: "And to keep it all in your pocket:",
};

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
  const bridge = BRIDGES[id.replace(/-h$/, "")];
  return (
    <header>
      {bridge && (
        <p className="mb-6 max-w-[34ch] font-serif text-[20px] italic leading-snug text-taupe">{bridge}</p>
      )}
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

const REMAKE_REASONS: [string, string][] = [
  ["Photos too dark?", "If your colours didn't feel right, the light was probably off. Remake it once, free, with a selfie facing a window."],
  ["New hair colour", "Going much lighter, darker or warmer changes which shades look best near your face."],
  ["A move to a new climate", "Moving somewhere sunnier or colder can change your skin's depth and what feels right to wear."],
  ["Curious about another archetype?", "Take the quiz again and see the same colours through a different style."],
];

export function ReportView({
  report,
  createdAt,
  photo,
  tryOn,
  plan = "signature",
  planName,
  ai,
  art = null,
  comeback = null,
}: {
  report: Report;
  createdAt?: string;
  photo?: string;
  tryOn?: TryOnData;
  plan?: PlanKey;
  /** The plan's name as set in /admin (defaults to the built-in name). */
  planName?: string;
  /** The archetype's character picture, if added. */
  art?: string | null;
  /** A returning-customer code to offer on the last page. */
  comeback?: { code: string; text: string } | null;
  /** Her own report: AI pictures used so far, and what to do when one is made or she upgrades. */
  ai?: {
    reportId: string;
    /** Its private link on the server, and this device's secret for it. */
    link?: { slug: string; token: string };
    /** The address her report link was emailed to while it was made. */
    delivered?: string;
    outfitPhoto?: string;
    onOutfitPhoto: (photo: string | undefined) => void;
    used: { glam: number; outfit: number };
    onUsed: (kind: AiPhotoKind) => void;
    onUpgrade: () => void;
  };
}) {
  const signature = plan === "signature";
  const name = planName ?? PLANS[plan].name;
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
      <PdfCapture
        label={`${name} by Archelle`}
        title={`${a.title} · ${name}`}
        fileName={`archelle-${report.isSample ? "sample" : "my"}-report-${a.slug}.pdf`}
      />
      {/* Cover */}
      <section className="pt-10 pb-14 sm:pt-16" aria-labelledby="report-title">
        <div className="grid items-center gap-8 sm:grid-cols-[1fr_240px]">
          <figure className="mx-auto w-[250px] sm:order-2 sm:w-full" data-pdf-card>
            <div className="rounded-card border border-line bg-cream p-4 sm:p-5">
              <div className="outline outline-1 outline-offset-[6px] outline-gold/50">
                <ArchetypeCard archetype={a} art={art} sizes="220px" priority />
              </div>
            </div>
            <figcaption className="mt-4 text-center">
              <span className="block font-serif text-[16px] italic text-gold-deep">The {report.season.result} edition</span>
              <span className="label-caps mt-1 block text-taupe">{report.isSample ? "Her" : "Your"} archetype card</span>
            </figcaption>
          </figure>
          <div>
            <p className="label-caps text-gold-deep">{name}</p>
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

        <dl className={`mt-10 grid border-y border-line ${report.contrast ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
          {[
            ["Undertone", report.undertone.result],
            ["Season", report.season.result],
            ["Face shape", report.faceShape.result],
            ...(report.contrast ? [["Contrast", report.contrast.label.replace(/ contrast$/, "")]] : []),
          ].map(([k, v], i) => (
            <div
              key={k}
              className={`py-5 ${
                report.contrast
                  ? `${i % 2 ? "border-l border-line pl-4" : "pr-4"} ${i >= 2 ? "border-t border-line sm:border-t-0" : ""} ${i === 2 ? "sm:border-l sm:pl-4" : ""}`
                  : i > 0
                    ? "border-l border-line pl-4"
                    : "pr-4"
              }`}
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
          {archetypeSeasonLines(a.title, a.intensity, report.season.result, !report.isSample).map((t) => (
            <p key={t} className="mt-2 text-espresso/80">{t}</p>
          ))}
        </div>
        <p className="mt-4 text-[15px] text-taupe">
          {report.isSample
            ? "An estimate from photos and answers. This sample shows an illustrative result."
            : "An estimate from your photos and answers. If your photos were too dark or blurry, you can remake your report once, free, with new photos."}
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

        <DownloadPdf className="mt-6" />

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
      <section id="undertone" className={sec} data-pdf-break>
        <SectionHead
          n={num("undertone")}
          id="undertone-h"
          title="Your undertone"
          result={report.undertone.result}
        />
        <p className="mt-4 text-[17px]">{report.undertone.summary}</p>
        {report.photoNote && (
          <p className="mt-4 rounded-card border border-line bg-cream p-4 text-[15px]">
            <span className="label-caps mr-2 text-gold-deep">About your photo</span>
            {report.photoNote}
          </p>
        )}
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
          face={
            tryOn
              ? { src: tryOn.photo, kind: "photo", points: tryOn.points }
              : photo
                ? { src: photo, kind: "photo" }
                : art
                  ? { src: art, kind: "art" }
                  : null
          }
          own={Boolean(photo)}
          undertone={report.undertone.result.toLowerCase()}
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
        {signature && FRAMES_AND_EARRINGS[report.faceShape.key] && (
          <div className="mt-8 grid gap-3 sm:grid-cols-2" data-pdf-keep>
            {[
              ["Glasses frames", FRAMES_AND_EARRINGS[report.faceShape.key].frames],
              ["Earrings", FRAMES_AND_EARRINGS[report.faceShape.key].earrings],
            ].map(([k, v]) => (
              <div key={k} className="rounded-card bg-cream p-5">
                <p className="label-caps text-gold-deep">{k}</p>
                <p className="mt-2 text-[16px]">{v}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {report.features && (
        <section id="features" className={sec}>
          <SectionHead
            n={num("features")}
            id="features-h"
            title="Your features"
            result="Eyes, cheekbones, nose, lips, jaw"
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
            {report.features.details.map((d) => (
              <div key={d.label} className="flex gap-2">
                <dt className="text-taupe">{d.label}</dt>
                <dd className="font-medium">{d.value}</dd>
              </div>
            ))}
          </dl>
          {report.features.standouts && (
            <div className="mt-8 rounded-card border border-line bg-cream p-6 shadow-soft">
              <p className="label-caps text-espresso">What stands out</p>
              <ul className="mt-5 flex flex-wrap justify-center gap-x-10 gap-y-6 sm:justify-start">
                {report.features.standouts.map((s) => (
                  <li key={s.key} className="flex flex-col items-center text-center">
                    <FaceCrop src={tryOn?.photo} points={tryOn?.points} area={STANDOUT_AREA[s.key]} size={128} />
                    <p className="mt-3 font-serif text-[22px] leading-tight">
                      {report.isSample ? "Her" : "Your"} {s.label.toLowerCase()}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[16px]">
                {report.isSample ? "These are her" : "These are your"} best features to play up. Each one has its own
                reading below.
              </p>
            </div>
          )}
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {report.features.readings.map((r) => (
              <div
                key={r.label}
                className="rounded-card border border-line p-6"
              >
                <div className="flex items-center gap-4">
                  {r.area && <FaceCrop src={tryOn?.photo} points={tryOn?.points} area={r.area} size={88} />}
                  <div>
                    <p className="label-caps text-gold-deep">{r.label}</p>
                    <h3 className="mt-2 font-serif text-[26px] font-medium leading-tight">
                      {r.result}
                    </h3>
                  </div>
                </div>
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
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-card border border-line p-6" data-pdf-keep>
            <h3 className="label-caps text-espresso">This, not that</h3>
            <ul className="mt-4 grid gap-4 text-[16px]">
              {report.nuance.map((n) => (
                <li key={n.pick.name} className="flex gap-3">
                  <Dot swatch={n.pick} size="size-8" />
                  <span>
                    <strong className="font-medium">{n.pick.name}</strong>, not {n.over.toLowerCase()}: {n.why}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-card border border-line bg-cream p-6" data-pdf-keep>
            <h3 className="label-caps text-espresso">Love something outside your palette?</h3>
            <p className="mt-2 text-[16px] text-espresso/80">Keep wearing it. These make it work:</p>
            <ol className="mt-3 grid gap-2 text-[16px]">
              {report.ownedTips.map((t, i) => (
                <li key={t} className="grid grid-cols-[22px_1fr]">
                  <span className="font-serif text-[18px] leading-[1.4] text-gold-deep" aria-hidden="true">{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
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
        {report.contrast && <ContrastCard contrast={report.contrast} sample={report.isSample} />}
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
              {report.contrast && (
                <p className="mt-2 text-[14px] text-gold-deep">
                  Tuned for {report.isSample ? "her" : "your"} {report.contrast.label.toLowerCase()}
                </p>
              )}
              <div
                className={`mt-6 grid items-start gap-6 ${tryOn && ai ? "sm:grid-cols-[280px_1fr]" : ""}`}
              >
                {tryOn && ai && (
                  <div className="w-full">
                    <LookPhoto photo={tryOn.photo} look={look} reportId={ai.reportId} />
                  </div>
                )}
                <ProductPalette look={look} sample={report.isSample} narrow={Boolean(tryOn && ai)} />
              </div>
              <div className="mt-8 border-t border-line pt-6">
                <LookGuide
                  look={look}
                  contrast={report.contrast}
                  photo={tryOn && ai ? tryOn.photo : undefined}
                  points={tryOn && ai ? tryOn.points : undefined}
                  reportId={tryOn && ai ? ai.reportId : undefined}
                  sample={report.isSample}
                />
              </div>
              <div className="mt-6 border-t border-line pt-6">
                <LookSteps
                  look={look}
                  contrast={report.contrast}
                  photo={tryOn && ai ? tryOn.photo : undefined}
                  points={tryOn && ai ? tryOn.points : undefined}
                  reportId={tryOn && ai ? ai.reportId : undefined}
                  sample={report.isSample}
                />
              </div>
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
              In a personal report, you get a full makeover in each look, on
              your own selfie: glowing skin, brows, liner, lashes and your colours,
              with your own hair kept as it is.
            </p>
            {art && (
              <figure className="mt-8 grid items-center gap-6 rounded-card bg-cream p-5 sm:grid-cols-[180px_1fr] sm:p-6">
                <div className="mx-auto w-[180px]">
                  <DrapePortrait hex={report.looks[2].shades[0].hex} face={{ src: art, kind: "art" }} />
                </div>
                <figcaption className="text-[16px]">
                  <span className="label-caps block text-gold-deep">In your report</span>
                  <span className="mt-2 block">
                    Your own selfie, made over in {report.looks.map((l) => l.name).join(", ").replace(/, ([^,]*)$/, " and $1")},
                    with every step written down so you can do it yourself.
                  </span>
                </figcaption>
              </figure>
            )}
          </>
        ) : tryOn && ai ? (
          <>
            <p className="mt-4 text-[17px]">
              Your full makeover in each look: glowing skin, brows, liner,
              lashes and your colours. Your hair stays your own, so you see the makeup alone.{" "}
              <span data-pdf-hide>Drag to compare before and after.</span>
            </p>
            <TryOn report={report} data={tryOn} glam={{ onUsed: () => ai.onUsed("glam"), reportId: ai.reportId }} />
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
        {report.textureNote && <p className="mt-3 text-[17px]">{report.textureNote}</p>}
        <div className="mt-8 grid gap-5">
          {report.hairstyles.map((h) => (
            <div key={h.name} className="rounded-card border border-line p-6">
              <h3 className="font-serif text-[26px] font-medium leading-tight">
                {h.name}
              </h3>
              {h.change && (
                <p className={`label-caps mt-2 ${h.change.kind === "styling" ? "text-taupe" : "text-gold-deep"}`}>
                  {h.change.kind === "styling" ? "Styling" : h.change.kind === "cut" ? "Haircut" : "Grow into it"}
                  <span className="ml-2 normal-case tracking-normal text-[14px] text-espresso/80">{h.change.text}</span>
                </p>
              )}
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
          {report.hairColour.advice && (
            <div className="mt-6 rounded-card bg-cream p-6" data-pdf-keep>
              <h4 className="label-caps text-espresso">On your dark base</h4>
              <ul className="mt-3 grid gap-2 text-[16px]">
                {report.hairColour.advice.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-[10px] size-[5px] shrink-0 rounded-full bg-gold" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Outfits */}
      <section id="style" className={sec} data-pdf-break>
        <SectionHead
          n={num("style")}
          id="style-h"
          title="Your outfits"
          result={`Dressing ${a.title}`}
        />
        {signature && guide ? (
          <>
            <OutfitGuideView guide={guide} report={report} photoShown={!report.isSample && Boolean(tryOn && ai)} />
            <FirstTen report={report} saveKey={ai?.reportId} />
            {report.isSample ? (
              <p className="mt-8 rounded-card border border-line p-6 text-[16px]">
                In a Signature report, you also get a picture of yourself,
                head to toe, dressed in this style and your colours, made from
                your own photo.
              </p>
            ) : (
              tryOn &&
              ai && (
                <OutfitMakeover
                  report={report}
                  title={a.title}
                  archetype={a.slug}
                  selfie={tryOn.photo}
                  points={tryOn.points}
                  fullLength={ai.outfitPhoto}
                  reportId={ai.reportId}
                  onUsed={() => ai.onUsed("outfit")}
                />
              )
            )}
          </>
        ) : (
          <UpgradeCard
            title="Dress like your archetype"
            body="Your outfit style guide (shapes, necklines, fabrics and key pieces in your colours), plus a picture of you, head to toe, wearing it."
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
                {r.swatches && (
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[14px]">
                    {r.swatches.map((c) => (
                      <li key={c.hex} className="flex items-center gap-2">
                        <Dot swatch={c} size="size-5" />
                        {c.name} <span className="text-taupe">{c.hex.toUpperCase()}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-1 text-[15px] text-taupe">
                  {r.finish} · {r.tip}
                </p>
                {r.products &&
                  (["global", "local"] as const).map((mk) => {
                    const list = r.products!.filter((p) => (p.market ?? "global") === mk);
                    if (!list.length) return null;
                    const both = r.products!.some((p) => (p.market ?? "global") !== mk);
                    return (
                      <div key={mk} className="mt-3" data-pdf-hide>
                        {both && <p className="label-caps mb-2 text-taupe">{MARKET_LABEL[mk]}</p>}
                        <ul className="flex flex-wrap gap-2">
                          {list.map((p) => (
                            <li key={p.url}>
                              <a
                                href={p.url}
                                target="_blank"
                                rel="sponsored noopener noreferrer"
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-chip border border-line px-4 text-[14px] text-espresso hover:border-gold"
                              >
                                <span className="label-caps text-gold-deep">{TIER_LABEL[p.tier]}</span>
                                {p.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
              </dd>
            </div>
          ))}
        </dl>
        <FoundationTest undertone={report.undertone.result} />
        {report.shades.some((r) => r.products) && (
          <p className="mt-4 text-[14px] text-taupe" data-pdf-hide>
            {AFFILIATE_NOTE}
          </p>
        )}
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

      {/* Quick-reference card and next step */}
      <section id="card" className={sec} data-pdf-break>
        <SectionHead n={num("card")} id="card-h" title="Your quick card" result="Everything on one screen" />
        <p className="mt-4 text-[17px]">
          Save it as your phone wallpaper, or show it at the beauty counter.
        </p>
        {!report.isSample && (
          <p className="mt-3 text-[17px]">
            Your next step: try one look this week, starting with {report.looks[0]?.name.toLowerCase()}.
          </p>
        )}
        <div className="mt-8 flex flex-col items-center gap-10 sm:flex-row sm:items-start sm:justify-center">
          <QuickCard report={report} title={a.title} />
          {signature && <Wallpaper report={report} title={a.title} />}
        </div>

        {!report.isSample && (
          <div className="mt-12" data-pdf-keep>
            <h3 className="font-serif text-[26px] font-medium leading-tight">When to make a new report</h3>
            <p className="mt-1 text-[15px] text-taupe">Your colouring doesn&apos;t change often, but your life does.</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {REMAKE_REASONS.map(([k, v]) => (
                <li key={k} className="rounded-card border border-line p-5">
                  <p className="label-caps text-gold-deep">{k}</p>
                  <p className="mt-2 text-[16px]">{v}</p>
                </li>
              ))}
            </ul>
            {comeback && (
              <p className="mt-5 rounded-card bg-cream p-5 text-[16px]">
                <span className="label-caps block text-gold-deep">For your next report</span>
                <span className="mt-2 block">
                  Use code <strong className="font-medium tracking-wide">{comeback.code}</strong> for {comeback.text}.{" "}
                  <Link
                    href={`/report/create?code=${encodeURIComponent(comeback.code)}`}
                    className="underline decoration-gold underline-offset-4"
                    data-pdf-hide
                  >
                    Start a new one
                  </Link>
                </span>
              </p>
            )}
          </div>
        )}
      </section>

      {!report.isSample && (
        <section className="border-t border-line py-14 text-center" data-pdf-hide>
          <p className="label-caps text-gold-deep">Keep it close</p>
          <h2 className="mt-3 font-serif text-[36px] font-medium leading-tight text-balance">
            {ai?.link ? "Your report has its own private link." : "Your report is saved in this browser."}
          </h2>
          <p className="mx-auto mt-3 max-w-[42ch] text-[17px] text-taupe">
            {ai?.link
              ? "Open it on any device. Keep the link to yourself: anyone with it can read your report. Your photos and AI pictures stay only on this device, and in your PDF."
              : "Bookmark this page to come back. Archelle never stored your photos; the copies in your report live only on this device."}
          </p>
          {ai?.link && (
            <div className="mt-8 flex justify-center">
              <EmailReport slug={ai.link.slug} token={ai.link.token} delivered={ai.delivered} />
            </div>
          )}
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
            <DownloadPdf className="my-2" />
            {!ai?.link && <EmailSummary report={report} title={a.title} />}
            {ai && <ForgetReport />}
          </div>
        </section>
      )}

      {report.isSample && (
        <section className="border-t border-line py-14 text-center" data-pdf-hide>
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

/** Her contrast on a low-medium-high scale, and what it means for every part of her makeup. */
function ContrastCard({ contrast, sample }: { contrast: NonNullable<Report["contrast"]>; sample?: boolean }) {
  const steps = ["Low", "Medium", "High"];
  return (
    <div className="mt-8 rounded-card border border-line bg-ivory p-6 sm:p-8" data-pdf-keep>
      <p className="label-caps text-gold-deep">{sample ? "Her" : "Your"} contrast</p>
      <h3 className="mt-2 font-serif text-[30px] font-medium leading-tight">{contrast.label}</h3>
      <div className="mt-5" role="img" aria-label={`Contrast scale: ${contrast.label.toLowerCase()} on a scale of low, medium and high`}>
        <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s} className={`h-2 rounded-full ${i === contrast.level ? "bg-espresso" : "bg-line"}`} />
          ))}
        </div>
        <div className="mt-2 grid grid-cols-3 text-[13px]" aria-hidden="true">
          {steps.map((s, i) => (
            <span
              key={s}
              className={`${i === 1 ? "text-center" : i === 2 ? "text-right" : ""} ${i === contrast.level ? "font-medium text-espresso" : "text-taupe"}`}
            >
              {s}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-5 text-[16px] text-taupe">{contrast.summary}</p>
      <p className="mt-3 text-[17px]">{contrast.meaning}</p>
      <dl className="mt-5 grid gap-3 border-t border-line pt-5 text-[16px]">
        {contrast.rules.map((r) => (
          <div key={r.area} className="grid grid-cols-[72px_1fr] gap-3">
            <dt className="label-caps pt-[3px] text-espresso">{r.area}</dt>
            <dd>{r.how}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 rounded-card bg-cream px-4 py-3 text-[15px]">
        <span className="font-medium">Go easy on: </span>
        {contrast.avoid}
      </p>
      <p className="mt-4 text-[15px] text-taupe">Every look below is tuned to this, and so are {sample ? "her" : "your"} makeover photos.</p>
    </div>
  );
}

