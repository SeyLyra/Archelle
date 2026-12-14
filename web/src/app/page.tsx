import { pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { siteUrl } from "@/lib/site-url";
import { BeginButton } from "@/components/BeginButton";
import { ExampleResult } from "@/components/ExampleResult";
import { HeroDeck } from "@/components/HeroDeck";
import { ReportPeek } from "@/components/ReportPeek";
import { NameStrip } from "@/components/NameStrip";
import { Wordmark } from "@/components/Wordmark";
import { ESSENCES, INTENSITIES } from "@/lib/archetypes";
import { SiteFooter } from "@/components/SiteFooter";

const STEPS = [
  {
    title: "Answer ten questions",
    body: "About your colouring, your features and the things you love. Mostly pictures, about two minutes.",
  },
  {
    title: "Meet your archetype",
    body: `Your intensity (${INTENSITIES.join(", ")}) meets your essence (${ESSENCES.join(", ")}). Together they point to one of twelve.`,
  },
  {
    title: "Keep your keys",
    body: "Your vibe, makeup and hair keys, signature lip and three-colour palette, with a card to share.",
  },
];

export const metadata = pageMeta({
  title: "Archelle · Discover your beauty archetype",
  absoluteTitle: true,
  description:
    "Free beauty archetype quiz: 12 archetypes, 10 questions, two minutes. Then a personal report from your selfie with your undertone, colour season, face shape, makeup looks and outfit colours.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebSite", "@id": `${siteUrl()}/#website`, url: siteUrl(), name: "Archelle", inLanguage: "en" },
          { "@type": "Organization", "@id": `${siteUrl()}/#org`, url: siteUrl(), name: "Archelle", logo: `${siteUrl()}/apple-icon.png` },
        ],
      }} />
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6 sm:px-12">
        <Wordmark />
      </header>

      <main>
        {/* First viewport */}
        <section className="mx-auto grid max-w-[1200px] lg:min-h-[calc(100svh-64px)] lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16 lg:px-12 lg:pb-12">
          <HeroDeck className="fade-in h-[46svh] min-h-[320px] max-h-[460px] w-full lg:order-2 lg:h-[min(76svh,720px)] lg:max-h-none lg:rounded-card" />

          <div className="px-6 pt-8 pb-12 sm:px-12 lg:order-1 lg:p-0">
            <h1
              className="rise font-serif text-[44px] font-medium leading-[1.02] tracking-[-0.01em] text-balance sm:text-[56px] lg:text-[72px]"
              style={{ ["--delay" as string]: "80ms" }}
            >
              Discover your beauty archetype.
            </h1>
            <p
              className="rise mt-4 max-w-[34ch] text-[17px] leading-normal text-taupe lg:mt-6 lg:text-[19px]"
              style={{ ["--delay" as string]: "180ms" }}
            >
              12 archetypes. 10 questions. The look you were born for.
            </p>
            <div className="rise mt-8 lg:mt-10" style={{ ["--delay" as string]: "280ms" }}>
              <BeginButton />
            </div>
          </div>
        </section>

        {/* The twelve */}
        <section aria-labelledby="twelve" className="pt-16 lg:pt-8">
          <div className="mx-auto max-w-[1200px] px-6 sm:px-12">
            <p id="twelve" className="label-caps text-gold-deep">
              The 12 archetypes
            </p>
            <p className="mt-3 max-w-[40ch] text-[17px] text-taupe">
              Three intensities across four essences. Every face belongs to one of them.
            </p>
          </div>
          <div className="mt-8">
            <NameStrip />
          </div>
        </section>

        {/* How it works */}
        <section
          aria-labelledby="how"
          className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 sm:px-12 lg:grid-cols-2 lg:gap-24 lg:py-24"
        >
          <div>
            <p className="label-caps text-gold-deep">How it works</p>
            <h2 id="how" className="mt-3 font-serif text-[36px] font-medium leading-[1.1] sm:text-[44px]">
              Three steps to your look.
            </h2>
            <ol className="mt-8 grid gap-8">
              {STEPS.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[32px_1fr] gap-x-4">
                  <span className="font-serif text-[28px] leading-none text-gold-deep" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-serif text-[24px] font-semibold leading-tight">{step.title}</h3>
                    <p className="mt-2 text-[16px] text-taupe">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:pt-10">
            <ExampleResult slug="champagne-classic" />
          </div>
        </section>

        <ReportPeek />

        {/* Close */}
        <section className="border-t border-line">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center px-6 py-16 text-center sm:px-12 lg:py-24">
            <h2 className="font-serif text-[36px] font-medium leading-[1.1] text-balance sm:text-[48px]">
              The look you were born for.
            </h2>
            <div className="mt-8 w-full sm:w-auto [&>div]:sm:items-center">
              <BeginButton />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
