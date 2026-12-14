import { JsonLd } from "@/components/JsonLd";
import { siteUrl } from "@/lib/site-url";
import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LockedReport } from "@/components/LockedReport";
import { ShareCard } from "@/components/ShareCard";
import { ArchetypeArt, artFor } from "@/components/ArchetypeArt";
import { Wordmark } from "@/components/Wordmark";
import { ARCHETYPES, getArchetype } from "@/lib/archetypes";
import { SiteFooter } from "@/components/SiteFooter";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return ARCHETYPES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const a = getArchetype((await params).slug);
  if (!a) return {};
  return pageMeta({
    title: `${a.title}: the ${a.name} beauty archetype`,
    description: `${a.tagline} ${a.vibe} Makeup, hair and the signature lip for ${a.title}, and a free quiz to find your own archetype.`,
    path: `/result/${a.slug}`,
    image: { url: `/og/${a.slug}.jpg`, alt: `${a.title} archetype card: ${a.name}` },
  });
}

export default async function ResultPage({ params }: { params: Promise<Params> }) {
  const a = getArchetype((await params).slug);
  if (!a) notFound();

  const sections = [
    { title: "Your vibe", body: a.vibe },
    { title: "Makeup keys", body: a.makeup },
    { title: "Hair keys", body: a.hair },
    { title: "Signature lip", body: a.signatureLip },
  ];

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Archelle", item: siteUrl() },
          { "@type": "ListItem", position: 2, name: "The 12 archetypes", item: `${siteUrl()}/archetypes` },
          { "@type": "ListItem", position: 3, name: a.title, item: `${siteUrl()}/result/${a.slug}` },
        ],
      }} />
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6 sm:px-12">
        <Wordmark />
      </header>

      <main className="mx-auto max-w-[720px] px-6 pt-10 pb-16 sm:pt-16">
        <section className="text-center">
          <div className="reveal mx-auto mb-10 w-[200px] sm:w-[240px]">
            <ArchetypeArt archetype={a} sizes="240px" priority />
          </div>
          <p className="reveal label-caps text-gold-deep" style={{ ["--delay" as string]: "150ms" }}>Your archetype</p>
          <h1
            className="reveal mt-4 font-serif text-[52px] font-medium leading-[1] tracking-[-0.01em] text-balance sm:text-[72px]"
            style={{ ["--delay" as string]: "250ms" }}
          >
            {a.title}
          </h1>
          <p
            className="reveal mt-3 font-serif text-[26px] font-medium leading-tight text-gold-deep sm:text-[30px]"
            style={{ ["--delay" as string]: "450ms" }}
          >
            {a.name}
          </p>
          <p
            className="reveal mt-4 font-serif text-[22px] italic leading-snug sm:text-[26px]"
            style={{ ["--delay" as string]: "600ms" }}
          >
            {a.tagline}
          </p>
          <p className="reveal mt-3 text-[15px] text-taupe" style={{ ["--delay" as string]: "600ms" }}>
            {a.intensity} intensity · {a.essence} essence
          </p>

          <ul
            className="reveal mt-10 flex justify-center gap-4"
            aria-label={`${a.name} palette`}
            style={{ ["--delay" as string]: "900ms" }}
          >
            {a.palette.map((hex) => (
              <li key={hex} className="size-14 rounded-full border border-espresso/10 sm:size-16" style={{ backgroundColor: hex }}>
                <span className="sr-only">{hex}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Your keys" className="fade-in mt-14 grid gap-4 sm:grid-cols-2" style={{ ["--delay" as string]: "1200ms" }}>
          {sections.map((s) => (
            <div key={s.title} className="rounded-card border border-line bg-cream p-6 shadow-soft">
              <h2 className="label-caps text-espresso">{s.title}</h2>
              <p className="mt-3 font-serif text-[21px] leading-snug">{s.body}</p>
            </div>
          ))}
        </section>

        <section aria-label="Share" className="mt-14 text-center">
          <ShareCard archetype={a} art={artFor(a.slug)} />
        </section>

        <div className="mt-14">
          <LockedReport archetype={a.slug} />
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/quiz"
            className="inline-flex min-h-[48px] items-center text-[16px] text-gold-deep underline underline-offset-4 hover:text-espresso"
          >
            Retake the quiz
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
