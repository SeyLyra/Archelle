"use client";

import { useEffect } from "react";
import { AiPhoto } from "@/components/AiPhoto";
import { makeAiPhoto } from "@/lib/ai-make";
import { useMakeovers } from "@/lib/use-makeovers";
import type { Report } from "@/lib/report";

/** Shrinks a picture to a JPEG data URL (longest side `max`), so two photos fit in one request. */
async function shrink(src: string, max = 1024): Promise<string> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * k);
  c.height = Math.round(img.naturalHeight * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.88);
}

/**
 * Her outfit picture, made by itself: as soon as her soft-glam makeover is ready, she is dressed in her
 * archetype's look with that same face, makeup and hair (on her full-length photo, if she added one).
 */
export function OutfitMakeover({
  report,
  title,
  archetype,
  selfie,
  points,
  fullLength,
  reportId,
  onUsed,
}: {
  report: Report;
  title: string;
  archetype: string;
  selfie: string;
  /** Her face points in her selfie, which are also where her face sits in each makeover. */
  points: number[];
  fullLength?: string;
  reportId: string;
  onUsed: () => void;
}) {
  const m = useMakeovers(reportId);
  // The soft-glam look suits a daytime outfit; fall back to any finished makeover.
  const order = [1, 0, 2].map((i) => report.looks[i]).filter(Boolean);
  const first = m.get(order[0].name);
  const face = first.image ?? (first.error ? order.map((l) => m.get(l.name).image).find(Boolean) : undefined);
  const subject = `dressed as ${title}`;
  const payload = {
    archetype,
    colours: report.palette.flatMap((g) => g.colours).slice(0, 6),
    metal: report.metals.best[0].replace(/[^A-Za-z' -]/g, ""),
    fullBody: Boolean(fullLength),
    ...(report.life?.climate ? { climate: report.life.climate } : {}),
    ...(report.life?.style ? { style: report.life.style } : {}),
  };

  useEffect(() => {
    if (!face) return;
    let live = true;
    shrink(face)
      .then((makeover) => {
        if (!live) return;
        const base = fullLength ?? makeover;
        return makeAiPhoto({
          reportId,
          kind: "outfit",
          subject,
          photo: base,
          payload: { ...payload, ...(fullLength ? { makeover } : {}) },
          // The picture redraws her face; her own made-over face is put back on it.
          faceFrom: { image: face, points },
        });
      })
      .then((made) => made && onUsed())
      .catch(() => {});
    return () => {
      live = false;
    };
    // payload is rebuilt each render from the same report; the picture is made once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [face, fullLength, reportId, subject, points]);

  return (
    <AiPhoto
      kind="outfit"
      photo={fullLength ?? face ?? selfie}
      subject={subject}
      eyebrow="Your outfit photo"
      title={`You, dressed as ${title}.`}
      body="Your archetype's signature look, in your own colours, with your makeover finished. Your face stays your face."
      payload={payload}
      onUsed={onUsed}
      reportId={reportId}
      auto
    />
  );
}
