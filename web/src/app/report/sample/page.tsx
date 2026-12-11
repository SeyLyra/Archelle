import Link from "next/link";
import { artFor } from "@/components/ArchetypeArt";
import { ReportView } from "@/components/ReportView";
import { Wordmark } from "@/components/Wordmark";
import { SAMPLE_REPORT } from "@/lib/report";

export const metadata = {
  title: "Sample report · Archelle",
  description: "An example of the personal Archelle Report.",
};

export default function SampleReportPage() {
  return (
    <>
      <div className="border-b border-line bg-cream">
        <div className="mx-auto max-w-[720px] px-6 pt-3 pb-1">
          <p className="text-[14px] leading-snug text-espresso">
            <span className="label-caps mr-2 text-espresso">Sample report</span>
            An example of what a personal report looks like. These results are illustrative, not a real person&apos;s.
          </p>
          <Link
            href="/quiz"
            className="mt-1 inline-flex min-h-[44px] items-center text-[15px] font-medium text-espresso underline decoration-gold underline-offset-4"
          >
            Take the free quiz first
          </Link>
        </div>
      </div>
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6 sm:px-12">
        <Wordmark />
      </header>
      <main>
        <ReportView report={SAMPLE_REPORT} art={artFor(SAMPLE_REPORT.archetypeSlug)} />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 py-8 text-[14px] text-taupe sm:flex-row sm:items-center sm:justify-between sm:px-12">
          <Wordmark className="!text-[18px]" />
          <p>© {new Date().getFullYear()} Archelle</p>
        </div>
      </footer>
    </>
  );
}
