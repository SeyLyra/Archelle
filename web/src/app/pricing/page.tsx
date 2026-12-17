import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { Wordmark } from "@/components/Wordmark";
import { SiteFooter } from "@/components/SiteFooter";
import { PlanCards } from "@/components/PlanCards";
import { SaleNote } from "@/components/PlanPrice";
import { PlanPromise } from "@/components/PlanPromise";
import { getBusiness } from "@/lib/business";

// Reads the business details from the server settings on each visit.
export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Pricing",
  description: "Two personal Archelle reports, each a one-time payment in US dollars, delivered instantly in your browser.",
  path: "/pricing",
});

const HOW = [
  {
    title: "1. Take the free quiz",
    body: "Ten questions, about two minutes, no account. You meet your beauty archetype for free.",
  },
  {
    title: "2. Choose a report and add your selfies",
    body: "Pick Essential or Signature, answer three short questions and add one to three selfies taken in daylight.",
  },
  {
    title: "3. Get it straight away",
    body: "Your report is made automatically in about a minute and opens in your browser. We email you its private link, and you can save it as a PDF.",
  },
];

export default function PricingPage() {
  const b = getBusiness();
  return (
    <>
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6 sm:px-12">
        <Wordmark />
      </header>
      <main className="mx-auto max-w-[960px] px-6 pt-10 pb-20">
        <p className="label-caps text-gold-deep">Pricing</p>
        <h1 className="mt-3 font-serif text-[40px] font-medium leading-[1.1] sm:text-[52px]">Your personal report</h1>
        <p className="mt-4 max-w-[640px] text-[17px]">
          A digital report made from your own selfies: your colours, your features, your makeup looks shown on your own
          photo, and the shades to buy. One payment, no subscription. Prices are in US dollars.
        </p>
        <SaleNote className="mt-5" />
        <PlanCards className="mt-8" href={() => "/quiz"} cta={(short) => `Start with the free quiz · ${short}`} />
        <PlanPromise className="mt-4" />
        <Link
          href="/report/sample"
          className="mt-5 inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4"
        >
          See a full sample report
        </Link>

        <section aria-labelledby="how-h" className="mt-14 border-t border-line pt-10">
          <h2 id="how-h" className="font-serif text-[30px] font-medium leading-tight">How it works</h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-3">
            {HOW.map((s) => (
              <li key={s.title} className="rounded-card border border-line bg-cream p-6">
                <p className="font-serif text-[21px] leading-snug">{s.title}</p>
                <p className="mt-2 text-[16px]">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="buy-h" className="mt-14 border-t border-line pt-10">
          <h2 id="buy-h" className="font-serif text-[30px] font-medium leading-tight">Good to know</h2>
          <ul className="mt-6 grid gap-3 text-[16px] sm:grid-cols-2">
            {[
              "One-time payment. No subscription and nothing renews.",
              "Delivered digitally and instantly: in your browser, by email link, and as a PDF you can save. Nothing is posted.",
              b.paymentPartner
                ? `Checkout is handled securely by ${b.paymentPartner}, our merchant of record, which also adds any sales tax due where you live.`
                : "Checkout is handled securely by our payment partner, which also adds any sales tax due where you live.",
              "Made automatically by our own software and AI from your photos and answers, the same way for every buyer.",
              "Style suggestions, not medical or skin-care advice.",
              "A free remake if your photos were too dark or blurry, and a refund if something went wrong on our side.",
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-[10px] size-[5px] shrink-0 rounded-full bg-gold" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[16px]">
            Read our{" "}
            <Link href="/refunds" className="underline decoration-gold underline-offset-4">Refunds</Link>,{" "}
            <Link href="/terms" className="underline decoration-gold underline-offset-4">Terms</Link> and{" "}
            <Link href="/privacy" className="underline decoration-gold underline-offset-4">Privacy</Link> pages, or{" "}
            <Link href="/contact" className="underline decoration-gold underline-offset-4">contact us</Link>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
