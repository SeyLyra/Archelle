"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ReportView } from "@/components/ReportView";
import { loadMyReport, saveMyReport, type SavedReport } from "@/lib/my-report";
import { previewHeaders } from "@/lib/preview";
import { buildReport } from "@/lib/report";
import { useSiteConfig } from "@/components/SiteConfig";
import type { StoredReport } from "@/lib/report-store";

/** Gives the report its private link (and emails it to her, if she gave her email while making it). */
async function linkReport(r: SavedReport): Promise<SavedReport | null> {
  const res = await fetch("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...previewHeaders() },
    body: JSON.stringify({ archetype: r.archetype, plan: r.plan, analysis: r.analysis, email: r.email }),
  }).catch(() => null);
  if (!res?.ok) return null;
  const { slug, token, emailed } = (await res.json()) as { slug: string; token: string; emailed?: SavedReport["emailed"] };
  const next = { ...r, slug, token, emailed };
  saveMyReport(next);
  return next;
}

/**
 * Her report. At /report/mine it is the one saved in this browser (sent on to its private link).
 * At /r/<slug> it is the stored text: with her photos when this is the device that made it, without them anywhere else.
 */
export function MyReport({ art, stored }: { art: Record<string, string | null>; stored?: StoredReport }) {
  const [saved, setSaved] = useState<SavedReport | null | undefined>(undefined);
  // At /report/mine, wait for the private link before showing the report, so nothing (like a
  // finished AI picture) is saved without it. If the link can't be made, show the report anyway.
  const [linkFailed, setLinkFailed] = useState(false);
  const { links, plans, comeback } = useSiteConfig();
  const router = useRouter();
  useEffect(() => setSaved(loadMyReport()), []);

  // At /report/mine: move on to the private link, making one if needed.
  useEffect(() => {
    if (stored || !saved) return;
    if (saved.slug) {
      router.replace(`/r/${saved.slug}`);
      return;
    }
    let live = true;
    linkReport(saved).then((next) => {
      if (!live) return;
      if (next?.slug) router.replace(`/r/${next.slug}`);
      else setLinkFailed(true);
    });
    return () => {
      live = false;
    };
  }, [saved, stored, router]);

  if (saved === undefined || (!stored && saved && !linkFailed)) return <div className="min-h-[70vh]" />;

  // Someone opened the link on another device (or after clearing this browser): the text, without photos.
  if (stored && saved?.slug !== stored.slug) {
    return (
      <>
        <div className="mx-auto mt-4 max-w-[720px] px-6" data-pdf-hide>
          <p className="rounded-card bg-cream px-5 py-4 text-[15px]">
            Your photos and AI pictures stay on the device this report was made on, so they aren&apos;t shown here. Your PDF has them too.
          </p>
        </div>
        <ReportView
          report={buildReport(stored.archetype, stored.analysis, false, links)}
          createdAt={stored.createdAt}
          plan={stored.plan}
          planName={plans[stored.plan].name}
          art={art[stored.archetype] ?? null}
          comeback={comeback}
        />
      </>
    );
  }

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
      // Never drop the private link or delivery details that were saved meanwhile.
      const disk = loadMyReport();
      const keep = disk && disk.createdAt === prev.createdAt ? { slug: disk.slug, token: disk.token, email: disk.email, emailed: disk.emailed } : {};
      const next = change({ ...prev, ...Object.fromEntries(Object.entries(keep).filter(([, v]) => v !== undefined)) });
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
        link: saved.slug && saved.token ? { slug: saved.slug, token: saved.token } : undefined,
        delivered: saved.emailed === "sent" ? saved.email : undefined,
        onUpgrade: () => {
          update((r) => ({ ...r, plan: "signature" }));
          if (saved.slug && saved.token) {
            fetch(`/api/reports/${saved.slug}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: saved.token, plan: "signature" }),
            }).catch(() => {});
          }
        },
      }}
    />
  );
}
