"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ReportView } from "@/components/ReportView";
import { loadMyReport, saveMyReport, type SavedReport } from "@/lib/my-report";
import { buildReport } from "@/lib/report";
import { useSiteConfig } from "@/components/SiteConfig";

export function MyReport({ art }: { art: Record<string, string | null> }) {
  const [saved, setSaved] = useState<SavedReport | null | undefined>(undefined);
  const { links, plans, comeback } = useSiteConfig();
  useEffect(() => setSaved(loadMyReport()), []);

  if (saved === undefined) return <div className="min-h-[70vh]" />;

  if (saved === null) {
    return (
      <div className="mx-auto max-w-[640px] px-6 pt-10 pb-20">
        <h1 className="font-serif text-[40px] font-medium leading-tight">No report here yet</h1>
        <p className="mt-3 max-w-[44ch] text-[17px] text-taupe">
          Reports are saved in the browser they were made in. Make yours in a few minutes, or look at a sample first.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
          <Link
            href="/report/create"
            className="flex min-h-[52px] w-full items-center justify-center rounded-card bg-gold px-8 text-[16px] font-medium text-espresso shadow-soft sm:w-auto"
          >
            Create my report
          </Link>
          <Link href="/report/sample" className="inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4">
            See a sample report
          </Link>
        </div>
      </div>
    );
  }

  // Always build on the latest saved report: several pictures can finish close together.
  const update = (change: (r: SavedReport) => SavedReport) =>
    setSaved((prev) => {
      if (!prev) return prev;
      const next = change(prev);
      saveMyReport(next);
      return next;
    });
  const used = saved.used ?? { glam: 0, outfit: 0 };

  return (
    <ReportView
      report={buildReport(saved.archetype, saved.analysis, false, links)}
      createdAt={saved.createdAt}
      photo={saved.photo}
      tryOn={saved.tryOn}
      plan={saved.plan ?? "essential"}
      planName={plans[saved.plan ?? "essential"].name}
      art={art[saved.archetype] ?? null}
      comeback={comeback}
      ai={{
        reportId: saved.createdAt,
        outfitPhoto: saved.outfitPhoto,
        onOutfitPhoto: (photo) => update((r) => ({ ...r, outfitPhoto: photo })),
        used,
        onUsed: (kind) =>
          update((r) => {
            const u = r.used ?? { glam: 0, outfit: 0 };
            return { ...r, used: { ...u, [kind]: u[kind] + 1 } };
          }),
        onUpgrade: () => update((r) => ({ ...r, plan: "signature" })),
      }}
    />
  );
}
