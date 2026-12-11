"use client";

import type { MakeupLook as Look } from "@/lib/report";
import { useMakeovers } from "@/lib/use-makeovers";

/** Her makeover in one look; her own photo with a soft "doing your makeup" while it is being made. */
export function LookPhoto({ photo, look, reportId }: { photo: string; look: Look; reportId: string }) {
  const m = useMakeovers(reportId);
  const now = m.get(look.name);
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-ivory" data-pdf-pending={m.loaded ? undefined : ""}>
      {/* eslint-disable-next-line @next/next/no-img-element -- her own photo or makeover, kept in her browser */}
      <img
        src={now.image ?? photo}
        alt={now.image ? `You wearing ${look.name}` : "You"}
        className={`size-full object-cover ${!now.image && now.making ? "scale-105 opacity-60 blur-[3px]" : ""}`}
      />
      {!now.image && now.making && (
        <p className="absolute inset-x-3 bottom-3 rounded-chip bg-ivory/90 px-3 py-1.5 text-center text-[13px]" data-pdf-hide>
          Doing your makeup…
        </p>
      )}
    </div>
  );
}
