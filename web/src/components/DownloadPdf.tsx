"use client";

import { useState } from "react";
import { getArchetype } from "@/lib/archetypes";
import type { TryOnData } from "@/lib/face-map";
import { OUTFITS } from "@/lib/outfits";
import type { PlanKey } from "@/lib/plans";
import type { Report } from "@/lib/report";

type Props = { report: Report; plan: PlanKey; createdAt?: string; photo?: string; tryOn?: TryOnData; className?: string };

/** Builds the report as a PDF in the browser and downloads it. Nothing is sent anywhere. */
export function DownloadPdf({ report, plan, createdAt, photo, tryOn, className = "" }: Props) {
  const [state, setState] = useState<"idle" | "making" | "error">("idle");

  async function download() {
    const a = getArchetype(report.archetypeSlug);
    if (!a) return;
    setState("making");
    try {
      const [{ pdf }, { ReportPdf }, { paintLookImage }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/lib/report-pdf"),
        import("@/lib/tryon-image"),
      ]);
      const lookImages = tryOn
        ? await Promise.all(report.looks.map((l) => paintLookImage(report, tryOn, l).catch(() => null)))
        : undefined;
      const blob = await pdf(
        <ReportPdf
          report={report}
          archetype={a}
          plan={plan}
          createdAt={createdAt}
          photo={photo}
          lookImages={lookImages}
          outfit={plan === "signature" ? OUTFITS[a.slug] : undefined}
          origin={window.location.origin}
        />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `archelle-${report.isSample ? "sample" : "my"}-report-${a.slug}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setState("idle");
    } catch (e) {
      console.error("PDF failed", e);
      setState("error");
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={download}
        disabled={state === "making"}
        className="inline-flex min-h-[48px] items-center gap-2 rounded-card border border-espresso/25 px-5 text-[16px] font-medium text-espresso transition-colors hover:border-espresso disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {state === "making" ? "Making your PDF…" : "Download PDF"}
      </button>
      {state === "error" && (
        <p role="alert" className="mt-2 text-[15px]">
          The PDF couldn&apos;t be made. Please try again.
        </p>
      )}
    </div>
  );
}
