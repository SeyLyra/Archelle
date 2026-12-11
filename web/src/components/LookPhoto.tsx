"use client";

import { useEffect, useState } from "react";
import type { TryOnData } from "@/lib/face-map";
import type { MakeupLook as Look, Report } from "@/lib/report";
import { paintLookImage } from "@/lib/tryon-image";

/** Her own photo with one look painted on: shows where everything goes, on her face. */
export function LookPhoto({ report, data, look }: { report: Report; data: TryOnData; look: Look }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    paintLookImage(report, data, look)
      .then((url) => live && setSrc(url))
      .catch(() => live && setSrc(data.photo));
    return () => {
      live = false;
    };
  }, [report, data, look]);

  return (
    <div className="aspect-[4/5] overflow-hidden rounded-card bg-ivory" data-pdf-pending={src ? undefined : ""}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- painted in her browser from her own photo
        <img src={src} alt={`You wearing ${look.name}`} className="size-full object-cover" />
      )}
    </div>
  );
}
