import { notFound } from "next/navigation";
import { allArt } from "@/components/ArchetypeArt";
import { MyReport } from "@/components/MyReport";
import { SiteFooter } from "@/components/SiteFooter";
import { Wordmark } from "@/components/Wordmark";
import { getReport } from "@/lib/report-store";

export const dynamic = "force-dynamic";

// Private: never in search results, and the link isn't passed on to other sites.
export const metadata = {
  title: "Your report · Archelle",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function StoredReportPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stored = await getReport(slug).catch(() => null);
  if (!stored) notFound();
  return (
    <>
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6 sm:px-12">
        <Wordmark />
      </header>
      <main>
        <MyReport art={allArt()} stored={stored} />
      </main>
      <SiteFooter />
    </>
  );
}
