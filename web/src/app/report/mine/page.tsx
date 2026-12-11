import { allArt } from "@/components/ArchetypeArt";
import { MyReport } from "@/components/MyReport";
import { Wordmark } from "@/components/Wordmark";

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
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 py-8 text-[14px] text-taupe sm:flex-row sm:items-center sm:justify-between sm:px-12">
          <p className="font-serif text-[18px] text-espresso">Archelle</p>
          <p>© {new Date().getFullYear()} Archelle</p>
        </div>
      </footer>
    </>
  );
}
