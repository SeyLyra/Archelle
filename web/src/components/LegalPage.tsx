import Link from "next/link";
import type { ReactNode } from "react";
import { getSiteConfig } from "@/lib/site-config-server";
import { SiteFooter } from "./SiteFooter";
import { Wordmark } from "./Wordmark";

/** Where people can reach us: set in /admin → Settings, or CONTACT_EMAIL in Vercel. */
export async function ContactLine() {
  const email = (await getSiteConfig()).contactEmail;
  return email ? (
    <a href={`mailto:${email}`} className="underline decoration-gold underline-offset-4">
      {email}
    </a>
  ) : (
    <Link href="/contact" className="underline decoration-gold underline-offset-4">
      our Contact page
    </Link>
  );
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6 sm:px-12">
        <Wordmark />
      </header>
      <main className="mx-auto max-w-[680px] px-6 pt-10 pb-20">
        <p className="label-caps text-gold-deep">Last updated {updated}</p>
        <h1 className="mt-3 font-serif text-[40px] font-medium leading-[1.1] sm:text-[52px]">{title}</h1>
        <div className="legal mt-10 space-y-5 text-[17px] leading-[1.65] text-espresso [&_h2]:mt-12 [&_h2]:font-serif [&_h2]:text-[26px] [&_h2]:font-medium [&_h2]:leading-tight [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-gold">
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
