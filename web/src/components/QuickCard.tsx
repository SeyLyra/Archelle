"use client";

import { useRef, useState } from "react";
import type { Report, Swatch } from "@/lib/report";
import { usePdfMode } from "@/lib/pdf-mode";
import { swatchStyle } from "@/lib/swatch-style";

/** Her whole report on one phone-sized card: to screenshot, save as a wallpaper, or show at the counter. */
export function QuickCard({ report, title }: { report: Report; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const pdf = usePdfMode();
  const [saving, setSaving] = useState(false);
  const six: Swatch[] = [...(report.palette.find((g) => g.group === "Signature")?.colours ?? []), ...(report.palette.find((g) => g.group === "Statement")?.colours ?? [])].slice(0, 6);
  const facts: [string, string][] = [
    ["Undertone", report.undertone.result],
    ["Season", report.season.result],
    ["Face shape", report.faceShape.result],
    ["Metals", report.metals.best.slice(0, 2).join(", ")],
  ];

  async function save() {
    if (!ref.current) return;
    setSaving(true);
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(ref.current, { pixelRatio: 3, backgroundColor: "#FAF7F2" });
      const link = document.createElement("a");
      link.href = url;
      link.download = `archelle-${title.toLowerCase().replace(/[^a-z]+/g, "-")}-card.png`;
      link.click();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col items-center">
      <div
        ref={ref}
        className="w-[300px] rounded-card border border-gold/60 bg-ivory px-7 py-9 text-center shadow-soft"
        data-pdf-keep
      >
        <p className="label-caps text-gold-deep">Archelle</p>
        <p className="mt-3 font-serif text-[34px] font-medium leading-none">{title}</p>
        <p className="mt-2 text-[14px] text-taupe">{report.season.result}</p>
        <ul className="mt-6 grid grid-cols-3 gap-3" aria-label="Your top colours">
          {six.map((c) => (
            <li key={c.hex} className="flex flex-col items-center gap-1.5 text-[11px] leading-tight">
              <span className="block size-12 rounded-full border border-espresso/10" style={swatchStyle(c.hex)} aria-hidden="true" />
              {c.name}
            </li>
          ))}
        </ul>
        <dl className="mt-6 grid gap-1.5 border-t border-line pt-5 text-left text-[13px]">
          {facts.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3">
              <dt className="text-taupe">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex justify-center gap-5 border-t border-line pt-5 text-[12px]">
          {[["Everyday lip", report.tryOn.everyday], ["Statement lip", report.tryOn.statement]].map(([k, c]) => (
            <div key={k as string} className="flex items-center gap-2 text-left">
              <span className="block size-6 rounded-full" style={swatchStyle((c as Swatch).hex)} aria-hidden="true" />
              <span>
                <span className="block text-taupe">{k as string}</span>
                {(c as Swatch).name}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-5 text-[12px] text-taupe">Your white: {report.season.bestWhite.toLowerCase()}</p>
      </div>
      {!pdf && (
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="mt-5 inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save as image"}
        </button>
      )}
    </div>
  );
}
