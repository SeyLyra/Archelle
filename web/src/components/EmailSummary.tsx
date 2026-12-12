"use client";

import type { Report } from "@/lib/report";

/**
 * Opens her own email app with her key results written out, so she has them anywhere.
 * Nothing goes through Archelle: her report lives only in this browser.
 */
export function EmailSummary({ report, title }: { report: Report; title: string }) {
  function open() {
    const colours = report.palette.flatMap((g) => g.colours).map((c) => c.name).join(", ");
    const body = [
      `My Archelle report: ${title}`,
      "",
      `Undertone: ${report.undertone.result}`,
      `Season: ${report.season.result}`,
      `Face shape: ${report.faceShape.result}`,
      `My colours: ${colours}`,
      `My white: ${report.season.bestWhite}`,
      `Metals: ${report.metals.best.join(", ")}`,
      `Everyday lip: ${report.tryOn.everyday.name}`,
      `Statement lip: ${report.tryOn.statement.name}`,
      `Looks: ${report.looks.map((l) => l.name).join(", ")}`,
      `Hair: ${report.hairstyles.map((h) => h.name).join(", ")}`,
      "",
      `Full report: ${location.href}`,
      "(It opens in the browser I made it in. The PDF keeps everything on any device.)",
    ].join("\n");
    location.href = `mailto:?subject=${encodeURIComponent(`My Archelle report: ${title}`)}&body=${encodeURIComponent(body)}`;
  }
  return (
    <button
      type="button"
      onClick={open}
      className="inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4"
    >
      Email me my summary
    </button>
  );
}
