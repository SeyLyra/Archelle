"use client";

// Her AI makeover photos (one per look), as the page should show them right now:
// ready, being made, or failed. Updates by itself when one finishes.
import { useEffect, useState } from "react";
import { listAiPhotos, type AiPhotoRecord } from "./ai-photos";
import { aiMakeState, subscribeAiMake } from "./ai-make";

export type Makeover = { image?: string; making: boolean; error?: string };

export function useMakeovers(reportId: string | undefined) {
  const [album, setAlbum] = useState<AiPhotoRecord[] | null>(null);
  const [, tick] = useState(0);

  useEffect(() => {
    if (!reportId) return;
    let live = true;
    const load = () =>
      listAiPhotos(reportId)
        .then((all) => live && setAlbum(all.filter((p) => p.kind === "glam")))
        .catch(() => live && setAlbum([]));
    load();
    const off = subscribeAiMake(() => {
      tick((n) => n + 1);
      load();
    });
    return () => {
      live = false;
      off();
    };
  }, [reportId]);

  return {
    loaded: album !== null,
    get(subject: string): Makeover {
      if (!reportId) return { making: false };
      const state = aiMakeState(reportId, "glam", subject);
      const image = state?.record?.image ?? album?.find((p) => p.subject === subject)?.image;
      return { image, making: !image && !state?.error, error: image ? undefined : state?.error };
    },
  };
}
