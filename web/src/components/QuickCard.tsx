"use client";

import { useRef, useState } from "react";
import type { Report, Swatch } from "@/lib/report";
import { usePdfMode } from "@/lib/pdf-mode";
import { swatchStyle } from "@/lib/swatch-style";
import { ARCHETYPES } from "@/lib/archetypes";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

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
    ...(report.contrast ? [["Contrast", report.contrast.label.replace(/ contrast$/, "")] as [string, string]] : []),
    ["Metals", report.metals.best.slice(0, 2).join(", ")],
  ];
  const lips: [string, Swatch][] = [
    ["Daily lip", report.tryOn.everyday],
    ["Bold lip", report.tryOn.statement],
  ];
  const i = ARCHETYPES.findIndex((x) => x.slug === report.archetypeSlug);
  const numeral = i >= 0 ? ROMAN[i] : "";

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
        className="w-[312px] rounded-card bg-ivory p-2 shadow-soft"
        data-pdf-keep
      >
        <div className="rounded-[10px] px-6 pt-6 pb-5 text-center shadow-[inset_0_0_0_1px_#B8976A,inset_0_0_0_4px_#FAF7F2,inset_0_0_0_5px_rgba(184,151,106,0.45)]">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-gold-deep">
            <span>Archelle</span>
            <span>{numeral ? `No. ${numeral} / XII` : "Quick card"}</span>
          </div>
          <p className="mt-6 font-serif text-[15px] italic text-taupe">The {report.season.result} edition</p>
          <p className="mt-1 font-serif text-[42px] font-medium leading-[0.95] tracking-[-0.01em] text-balance">{title}</p>
          <div className="mx-auto mt-4 flex w-16 items-center gap-1.5" aria-hidden="true">
            <span className="h-px flex-1 bg-gold" />
            <span className="size-1.5 rotate-45 bg-gold" />
            <span className="h-px flex-1 bg-gold" />
          </div>
          <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-3" aria-label="Your top colours">
            {six.map((c) => (
              <li key={c.hex} className="flex flex-col items-center gap-1.5 text-[11px] leading-tight">
                <span className="block size-11 rounded-full border border-espresso/10" style={swatchStyle(c.hex)} aria-hidden="true" />
                {c.name}
              </li>
            ))}
          </ul>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-left">
            {facts.map(([k, v], i) => (
              <div key={k} className={facts.length % 2 && i === facts.length - 1 ? "col-span-2" : undefined}>
                <dt className="text-[9.5px] uppercase tracking-[0.2em] text-taupe">{k}</dt>
                <dd className="mt-0.5 font-serif text-[16px] leading-tight">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid grid-cols-2 gap-x-4 border-t border-line pt-4 text-left">
            {lips.map(([k, c]) => (
              <div key={k} className="flex items-center gap-2">
                <span className="block size-6 shrink-0 rounded-full border border-espresso/10" style={swatchStyle(c.hex)} aria-hidden="true" />
                <span className="leading-tight">
                  <span className="block text-[9.5px] uppercase tracking-[0.2em] text-taupe">{k}</span>
                  <span className="font-serif text-[15px]">{c.name}</span>
                </span>
              </div>
            ))}
          </div>
          <p className="mt-5 font-serif text-[13px] italic text-gold-deep">Your white is {report.season.bestWhite.toLowerCase()}.</p>
        </div>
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
