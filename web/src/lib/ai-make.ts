// Makes AI pictures through /api/glam, once per picture, and tells every part of the page when one is
// being made, is ready, or failed. Pictures are saved in this browser (see ai-photos.ts).
import { previewHeaders } from "./preview";
import { listAiPhotos, saveAiPhoto, type AiPhotoRecord } from "./ai-photos";
import { alignToHerFace, putHerFace } from "./face-align";

export type AiKind = "glam" | "outfit";
export type MakeState = { making: boolean; error?: string; record?: AiPhotoRecord };

const MESSAGES: Record<string, string> = {
  invite_only: "These pictures can't be made from this link right now. Please write to us from the Contact page.",
  busy: "Lots of pictures are being made right now. Please try again in a few minutes.",
  not_configured: "These pictures aren't switched on yet. Please check back soon.",
  no_image: "This photo didn't work. Try making your report again with a clear, front-facing selfie.",
};

const states = new Map<string, MakeState>();
const listeners = new Set<() => void>();
const keyOf = (reportId: string, kind: AiKind, subject: string) => `${reportId}|${kind}|${subject}`;

function set(key: string, s: MakeState) {
  states.set(key, s);
  listeners.forEach((fn) => fn());
}

export function subscribeAiMake(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export const aiMakeState = (reportId: string, kind: AiKind, subject: string) => states.get(keyOf(reportId, kind, subject));

/** Makes one picture unless it is already made or being made. Returns true when a new picture was made. */
export async function makeAiPhoto(req: {
  reportId: string;
  kind: AiKind;
  subject: string;
  photo: string;
  payload: Record<string, unknown>;
  /** She tapped "Try again": retry after an error. Automatic calls never retry by themselves. */
  retry?: boolean;
  /** Her face points in `photo`: the makeover is warped back onto her real face shape. */
  align?: number[];
  /** Her finished makeover and her face points in it: put onto the new picture's face (the outfit photo). */
  faceFrom?: { image: string; points: number[] };
}): Promise<boolean> {
  const key = keyOf(req.reportId, req.kind, req.subject);
  const now = states.get(key);
  if (now?.making || now?.record || (now?.error && !req.retry)) return false;
  set(key, { making: true });
  try {
    const saved = (await listAiPhotos(req.reportId)).find((p) => p.kind === req.kind && p.subject === req.subject);
    if (saved) {
      set(key, { making: false, record: saved });
      return false;
    }
    const ask = async () => {
      const res = await fetch("/api/glam", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...previewHeaders() },
        body: JSON.stringify({ kind: req.kind, photo: req.photo, ...req.payload }),
      });
      const data = (await res.json().catch(() => ({}))) as { image?: string; error?: string; detail?: string };
      if (!res.ok || !data.image) {
        const message = MESSAGES[data.error ?? ""] ?? "Something went wrong. Please try again.";
        set(key, { making: false, error: [message, data.detail].filter(Boolean).join(" ") });
        return null;
      }
      return data.image;
    };
    const made = await ask();
    if (!made) return false;
    let image = made;
    if (req.align) {
      // Her real face, with the makeup moved onto it. If the makeover can't be matched to her face (a turned
      // head or a different crop), it is made once more rather than shown with a face that isn't hers.
      const fit = (pic: string) => alignToHerFace(pic, req.align!, req.photo).catch(() => null);
      let fitted = await fit(made);
      if (!fitted) {
        const again = await ask();
        if (again) {
          fitted = await fit(again);
          image = again;
        } else {
          set(key, { making: true });
        }
      }
      if (fitted) image = fitted;
    }
    if (req.faceFrom) {
      image = (await putHerFace(image, req.faceFrom.image, req.faceFrom.points).catch(() => null)) ?? image;
    }
    const record = (await saveAiPhoto({ report: req.reportId, kind: req.kind, subject: req.subject, image })) ?? {
      id: `unsaved-${Date.now()}`,
      report: req.reportId,
      kind: req.kind,
      subject: req.subject,
      image,
      createdAt: Date.now(),
    };
    set(key, { making: false, record });
    return true;
  } catch {
    set(key, { making: false, error: "We couldn't reach the studio. Check your connection and try again." });
    return false;
  }
}
