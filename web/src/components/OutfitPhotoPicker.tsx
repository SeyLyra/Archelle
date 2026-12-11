"use client";

import { useId, useRef, useState } from "react";

/** Resizes a photo in the browser to a JPEG data URL, longest side `max` px. */
async function toJpeg(file: File, max = 1400): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.86);
}

/** Lets her add a full-length photo, so outfit pictures show her real body and the whole look, head to toe. */
export function OutfitPhotoPicker({ current, onPick }: { current?: string; onPick: (photo: string | undefined) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const id = useId();

  async function choose(file?: File) {
    if (!file) return;
    setError("");
    try {
      onPick(await toJpeg(file));
    } catch {
      setError("That photo couldn't be opened. Please choose a JPEG or PNG photo.");
    }
  }

  return (
    <div className="mt-8 flex items-center gap-5 rounded-card border border-line p-5" data-pdf-hide>
      <div className="flex aspect-[2/3] w-20 shrink-0 items-center justify-center overflow-hidden rounded-chip bg-cream">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element -- her own photo, kept in her browser
          <img src={current} alt="Your full-length photo" className="size-full object-cover" />
        ) : (
          <svg viewBox="0 0 24 32" className="w-8 text-taupe" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <circle cx="12" cy="4.5" r="3" />
            <path d="M8.5 30.5l1-10-2.5-6.5c1-3 3-4.5 5-4.5s4 1.5 5 4.5l-2.5 6.5 1 10" />
          </svg>
        )}
      </div>
      <div className="min-w-0">
        <p className="font-medium">{current ? "Your full-length photo is added" : "Optional: a full-length photo for your outfit picture"}</p>
        <p id={`${id}-hint`} className="mt-1 text-[15px] text-taupe">
          Head to toe, facing the camera, in good light and fitted clothes (ask a friend, or use a mirror or timer). Without it, we dress you from your selfie.
        </p>
        <div className="mt-2 flex flex-wrap gap-x-5">
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="inline-flex min-h-[44px] items-center text-[15px] font-medium underline decoration-gold underline-offset-4"
          >
            {current ? "Change photo" : "Add a full-length photo"}
          </button>
          {current && (
            <button
              type="button"
              onClick={() => onPick(undefined)}
              className="inline-flex min-h-[44px] items-center text-[15px] underline decoration-line underline-offset-4"
            >
              Use my selfie instead
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-1 text-[15px]">
            {error}
          </p>
        )}
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-describedby={`${id}-hint`}
          onChange={(e) => {
            choose(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
