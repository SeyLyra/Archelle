import { allArt } from "@/components/ArchetypeArt";
import { MyReport } from "@/components/MyReport";
import { Wordmark } from "@/components/Wordmark";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata = {
  title: "Your report · Archelle",
  robots: { index: false },
};

export default function MyReportPage() {
  return (
    <>
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6 sm:px-12">
        <Wordmark />
      </header>
      <main>
        <MyReport art={allArt()} />
      </main>
      <SiteFooter />
    </>
  );
}
