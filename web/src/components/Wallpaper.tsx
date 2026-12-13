"use client";

import { useRef, useState } from "react";
import { usePdfMode } from "@/lib/pdf-mode";
import type { Report, Swatch } from "@/lib/report";
import { swatchStyle } from "@/lib/swatch-style";

/** A 1080×1920 phone wallpaper of her twelve colours. The top is left clear for the phone's clock. */
export function Wallpaper({ report, title }: { report: Report; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const pdf = usePdfMode();
  const [state, setState] = useState<"idle" | "making" | "error">("idle");
  const colours: Swatch[] = report.palette.flatMap((g) => g.colours).slice(0, 12);
  if (pdf || colours.length < 6) return null;

  async function save() {
    if (!ref.current) return;
    setState("making");
    try {
      const { toBlob } = await import("html-to-image");
      const blob = await toBlob(ref.current, { pixelRatio: 3, width: 360, height: 640 });
      if (!blob) throw new Error("no image");
      const file = new File([blob], `archelle-${title.toLowerCase().replace(/[^a-z]+/g, "-")}-wallpaper.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch(() => {});
      } else {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      }
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="flex flex-col items-center">
      <div className="h-[320px] w-[180px] overflow-hidden rounded-[22px] border-4 border-espresso shadow-soft" aria-hidden="true">
        <div className="origin-top-left scale-50">
          <div ref={ref} className="relative flex h-[640px] w-[360px] flex-col justify-end bg-ivory px-9 pb-16 text-center text-espresso">
            <ul className="grid grid-cols-3 gap-x-5 gap-y-4">
              {colours.map((c) => (
                <li key={c.hex} className="flex flex-col items-center gap-1.5">
                  <span className="block size-[58px] rounded-full border border-espresso/10" style={swatchStyle(c.hex)} />
                  <span className="text-[10px] leading-tight">{c.name}</span>
                </li>
              ))}
            </ul>
            <div className="mx-auto mt-7 flex w-14 items-center gap-1.5">
              <span className="h-px flex-1 bg-gold" />
              <span className="size-1.5 rotate-45 bg-gold" />
              <span className="h-px flex-1 bg-gold" />
            </div>
            <p className="mt-4 font-serif text-[22px] font-medium leading-none">{title}</p>
            <p className="mt-1.5 font-serif text-[14px] italic text-taupe">{report.season.result} · Archelle</p>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={save}
        disabled={state === "making"}
        className="mt-5 inline-flex min-h-[48px] items-center text-[16px] text-espresso underline decoration-gold underline-offset-4 disabled:opacity-60"
      >
        {state === "making" ? "Making your wallpaper…" : "Save phone wallpaper"}
      </button>
      {state === "error" && (
        <p role="alert" className="mt-2 text-[15px]">
          We couldn&apos;t make the picture. Please try again.
        </p>
      )}
    </div>
  );
}
