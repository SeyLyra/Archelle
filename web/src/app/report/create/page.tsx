import { Suspense } from "react";
import { CreateReport } from "@/components/CreateReport";
import { Wordmark } from "@/components/Wordmark";

export const metadata = {
  title: "Create your report · Archelle",
  description: "Read your undertone, colour season and face shape from a selfie.",
  robots: { index: false },
};

export default function CreateReportPage() {
  return (
    <>
      <header className="mx-auto flex h-16 max-w-[1200px] items-center px-6 sm:px-12">
        <Wordmark />
      </header>
      <main className="mx-auto max-w-[640px] px-6 pt-6 pb-20">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <CreateReport />
        </Suspense>
      </main>
    </>
  );
}
