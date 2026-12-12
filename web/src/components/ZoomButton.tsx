"use client";

import { useRef, useState } from "react";
import { usePdfMode } from "@/lib/pdf-mode";

/** A button on the photo that opens it full screen; tap the photo there to zoom in closer. */
export function ZoomButton({ photos, name }: { photos: { label: string; src: string; alt: string }[]; name: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [which, setWhich] = useState(0);
  const [close, setClose] = useState(false);
  const pdf = usePdfMode();
  const shut = () => {
    ref.current?.close();
    setClose(false);
  };
  if (pdf) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setWhich(0);
          ref.current?.showModal();
        }}
        className="absolute right-3 bottom-3 z-10 flex min-h-[44px] items-center gap-2 rounded-chip bg-ivory/90 px-3 text-[15px] text-espresso shadow-soft hover:bg-ivory"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5" strokeLinecap="round" />
        </svg>
        Zoom
      </button>
      <dialog
        ref={ref}
        aria-label={`${name}, full size`}
        onClose={() => setClose(false)}
        onClick={(e) => e.target === e.currentTarget && shut()}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-espresso/95 p-0 text-ivory backdrop:bg-espresso/60"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 p-3">
            {photos.length > 1 &&
              photos.map((ph, k) => (
                <button
                  key={ph.label}
                  type="button"
                  aria-pressed={which === k}
                  onClick={() => setWhich(k)}
                  className={`label-caps min-h-[44px] rounded-chip px-4 ${which === k ? "bg-ivory text-espresso" : "border border-ivory/40 text-ivory"}`}
                >
                  {ph.label}
                </button>
              ))}
            <button type="button" onClick={shut} className="ml-auto min-h-[44px] rounded-chip border border-ivory/40 px-4 text-[15px]">
              Close
            </button>
          </div>
          <div
            className="min-h-0 flex-1 overflow-auto"
            onClick={(e) => {
              const box = e.currentTarget;
              const img = box.querySelector("img");
              if (close || !img) return setClose(false);
              // Zoom in on the spot she tapped.
              const r = img.getBoundingClientRect();
              const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
              const fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
              setClose(true);
              requestAnimationFrame(() => {
                box.scrollLeft = fx * box.scrollWidth - box.clientWidth / 2;
                box.scrollTop = fy * box.scrollHeight - box.clientHeight / 2;
              });
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- her photo, full size */}
            <img
              src={photos[which]?.src}
              alt={photos[which]?.alt}
              className={close ? "w-[250%] max-w-none cursor-zoom-out" : "mx-auto h-full w-full cursor-zoom-in object-contain"}
            />
          </div>
          <p className="p-3 text-center text-[14px] text-ivory/70">Tap the photo to zoom in or out</p>
        </div>
      </dialog>
    </>
  );
}

