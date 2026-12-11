"use client";

import { useState } from "react";
import type { Swatch } from "@/lib/report-library";

type Props = {
  photo: string;
  look: string;
  lips: Swatch;
  liner: "wing" | "line" | "smudge" | "none";
  linerShade: Swatch;
  shades: Swatch[];
  eyeShape?: string;
};

type State =
  | { step: "idle" }
  | { step: "making" }
  | { step: "done"; image: string; look: string }
  | { step: "error"; message: string };

const MESSAGES: Record<string, string> = {
  busy: "Lots of glam photos are being made right now. Please try again in a few minutes.",
  not_configured: "The glam photo isn't switched on yet. Please check back soon.",
  no_image: "This photo didn't work for a glam photo. Try making your report again with a clear, front-facing selfie.",
};

/** The AI "full glam" photo: the chosen look made photo-real on her own selfie, through Gemini. */
export function GlamPhoto(props: Props) {
  const [state, setState] = useState<State>({ step: "idle" });

  async function make() {
    setState({ step: "making" });
    try {
      const res = await fetch("/api/glam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...props, shades: props.shades.slice(0, 6) }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; image?: string; error?: string };
      if (!res.ok || !data.image) {
        setState({ step: "error", message: MESSAGES[data.error ?? ""] ?? "Something went wrong. Please try again." });
        return;
      }
      setState({ step: "done", image: data.image, look: props.look });
    } catch {
      setState({ step: "error", message: "We couldn't reach the studio. Check your connection and try again." });
    }
  }

  const stale = state.step === "done" && state.look !== props.look;

  return (
    <section aria-labelledby="glam-h" className="mt-10 overflow-hidden rounded-card border border-line">
      <div className="grid gap-0 md:grid-cols-[1fr_1.1fr]">
        <div className="relative aspect-[4/5] bg-cream">
          {state.step === "done" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={state.image} alt={`You in the ${state.look} look, full glam`} className="size-full object-cover" />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={props.photo} alt="" className={`size-full object-cover ${state.step === "making" ? "opacity-60 blur-[2px]" : ""}`} />
              {state.step === "making" && (
                <div className="absolute inset-0 flex items-center justify-center" role="status">
                  <p className="rounded-chip bg-ivory px-4 py-2 text-[15px] shadow-soft">Doing your makeup… about 20 seconds</p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-8">
          <p className="label-caps text-gold-deep">Full glam photo</p>
          <h3 id="glam-h" className="mt-2 font-serif text-[30px] font-medium leading-tight">
            See {props.look} done properly.
          </h3>
          <p className="mt-3 text-[16px]">
            Our AI makeup artist applies the whole look to your selfie, photo-real: skin, eyes, cheeks and lips together, in your
            shades. Your face stays your face.
          </p>

          {state.step === "error" && (
            <p role="alert" className="mt-4 rounded-chip bg-cream px-4 py-3 text-[15px] text-espresso">
              {state.message}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {(state.step !== "done" || stale) && (
              <button
                type="button"
                onClick={make}
                disabled={state.step === "making"}
                className="min-h-[48px] rounded-card bg-gold px-6 text-[16px] font-medium text-espresso shadow-soft transition-colors hover:bg-[#c7a679] disabled:opacity-60"
              >
                {state.step === "making" ? "Creating…" : stale ? `Create ${props.look} instead` : "Create my glam photo"}
              </button>
            )}
            {state.step === "done" && (
              <a
                href={state.image}
                download={`archelle-${state.look.toLowerCase().replace(/[^a-z]+/g, "-")}.png`}
                className="inline-flex min-h-[48px] items-center rounded-card border border-espresso/20 px-6 text-[16px] font-medium hover:border-espresso"
              >
                Save photo
              </a>
            )}
          </div>

          <p className="mt-5 text-[14px] text-taupe">
            Made by AI from your photo, so small details can change. Your photo is sent to our image partner only to make this
            picture and is not kept by Archelle. Save it if you love it: it disappears when you leave this page.
          </p>
        </div>
      </div>
    </section>
  );
}
