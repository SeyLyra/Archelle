"use client";

import { useRef, useState } from "react";
import type { Archetype } from "@/lib/archetypes";
import { luminance } from "@/components/ArchetypeCard";

/**
 * "Share my archetype": a 1080×1920 story image (DESIGN.md 6.6). On phones it opens the share sheet;
 * elsewhere it downloads the picture.
 */
export function ShareCard({ archetype: a }: { archetype: Archetype }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "making" | "error">("idle");
  const sorted = [...a.palette].sort((x, y) => luminance(y) - luminance(x));
  const [light, next] = sorted;
  // A gentle gradient: only part of the way to the second colour, so one text colour reads on all of it.
  const mix = (x: string, y: string, t: number) =>
    "#" + [1, 3, 5].map((i) => Math.round(parseInt(x.slice(i, i + 2), 16) * (1 - t) + parseInt(y.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
  const far = mix(light, next, Math.abs(luminance(light) - luminance(next)) > 0.3 ? 0.3 : 1);
  const ink = Math.min(luminance(light), luminance(far)) > 0.3 ? "#2B2420" : Math.max(luminance(light), luminance(far)) < 0.25 ? "#FAF7F2" : "#2B2420";

  async function share() {
    if (!ref.current) return;
    setState("making");
    try {
      const { toBlob } = await import("html-to-image");
      const blob = await toBlob(ref.current, { pixelRatio: 3, width: 360, height: 640 });
      if (!blob) throw new Error("no image");
      const file = new File([blob], `archelle-${a.slug}.png`, { type: "image/png" });
      const text = `I'm ${a.title}, ${a.name}. Find your beauty archetype:`;
      const url = location.origin;
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, url }).catch(() => {});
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
      {/* The card itself, drawn at 360×640 and saved at 3×: 1080×1920. Shown small as a preview. */}
      <div className="h-[320px] w-[180px] overflow-hidden rounded-card shadow-soft" aria-hidden="true">
        <div className="origin-top-left scale-50">
          <div
            ref={ref}
            className="flex h-[640px] w-[360px] flex-col items-center justify-between px-8 py-14 text-center"
            style={{ background: `linear-gradient(180deg, ${light} 0%, ${far} 100%)`, color: ink }}
          >
            <p className="label-caps" style={{ color: ink, opacity: 0.8 }}>My beauty archetype</p>
            <div>
              <p className="font-serif text-[54px] font-medium leading-[0.95]">{a.title}</p>
              <p className="mt-3 font-serif text-[24px] italic">{a.name}</p>
              <p className="mx-auto mt-5 max-w-[24ch] text-[15px] leading-snug" style={{ opacity: 0.85 }}>{a.tagline}</p>
              <div className="mt-8 flex justify-center gap-4">
                {a.palette.map((hex) => (
                  <span key={hex} className="block size-12 rounded-full" style={{ backgroundColor: hex, boxShadow: "0 0 0 2px rgba(250,247,242,0.9)" }} />
                ))}
              </div>
            </div>
            <div>
              <p className="font-serif text-[22px]">Archelle</p>
              <p className="mt-1 text-[13px]" style={{ opacity: 0.8 }}>Discover yours</p>
            </div>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={share}
        disabled={state === "making"}
        className="mt-6 flex min-h-[52px] items-center justify-center rounded-card bg-gold px-8 text-[16px] font-medium text-espresso shadow-soft transition-[background-color,transform] duration-150 hover:bg-gold/90 active:scale-[0.98] disabled:opacity-60"
      >
        {state === "making" ? "Making your card…" : "Share my archetype"}
      </button>
      {state === "error" && (
        <p role="alert" className="mt-3 text-[15px]">
          We couldn&apos;t make the picture. Please try again.
        </p>
      )}
    </div>
  );
}
