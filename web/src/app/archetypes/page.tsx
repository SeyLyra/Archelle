import { JsonLd } from "@/components/JsonLd";
import { siteUrl } from "@/lib/site-url";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { BeginButton } from "@/components/BeginButton";
import { ArchetypeArt } from "@/components/ArchetypeArt";
import { Wordmark } from "@/components/Wordmark";
import { ARCHETYPES } from "@/lib/archetypes";

export const metadata = pageMeta({
  title: "The 12 beauty archetypes",
  description:
    "Meet all twelve beauty archetypes, from soft and romantic to bold and edgy: each with its own makeup, hair, signature lip and colours. Which one are you?",
  path: "/archetypes",
});

export default function ArchetypesPage() {
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "The 12 beauty archetypes",
        itemListElement: ARCHETYPES.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: `${a.title} (${a.name})`, url: `${siteUrl()}/result/${a.slug}` })),
      }} />
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6 sm:px-12">
        <Wordmark />
      </header>
      <main className="mx-auto max-w-[1200px] px-6 pt-10 pb-20 sm:px-12 sm:pt-16">
        <p className="label-caps text-gold-deep">The deck</p>
        <h1 className="mt-4 max-w-[16ch] font-serif text-[48px] font-medium leading-[1.02] sm:text-[64px]">
          Twelve archetypes. One is yours.
        </h1>
        <p className="mt-4 max-w-[46ch] text-[17px] text-taupe">
          Each card is a way of being beautiful. Take the quiz to draw yours.
        </p>
        <div className="mt-8 [&>div]:items-start">
          <BeginButton />
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4">
          {ARCHETYPES.map((a) => (
            <li key={a.slug}>
              <Link href={`/result/${a.slug}`} className="group block rounded-card">
                <ArchetypeArt
                  archetype={a}
                  sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
                  className="transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none"
                />
                <p className="mt-3 font-serif text-[20px] font-medium leading-tight">{a.title}</p>
                <p className="mt-0.5 text-[15px] text-taupe">
                  {a.intensity} · {a.essence}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
