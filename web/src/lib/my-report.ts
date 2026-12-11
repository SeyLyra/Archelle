// The visitor's own report lives in this browser only (no accounts yet).
import { isPlan, type PlanKey } from "./plans";
import { getArchetype } from "./archetypes";
import type { Analysis } from "./report";
import { POINT_COUNT, type TryOnData } from "./face-map";
import { BROW_KEYS, CONTRAST_KEYS, EYE_SHAPE_KEYS, LIP_KEYS, type Features } from "./report-features";
import { FACE_SHAPE_KEYS, SEASON_KEYS, UNDERTONE_KEYS } from "./report-library";

export const MY_REPORT_KEY = "archelle-report";

/** photo: a small face crop for the colour drape, kept only in this browser. */
export type SavedReport = {
  archetype: string;
  /** Which report she chose. Older saved reports have none and count as Essential. */
  plan?: PlanKey;
  /** Optional waist-up photo for the AI outfit pictures. Only on this device. */
  outfitPhoto?: string;
  /** AI pictures already made for this report. */
  used?: { glam: number; outfit: number };
  analysis: Analysis;
  createdAt: string;
  photo?: string;
  /** Face-centred photo and face points for the try-on. Only on this device. */
  tryOn?: TryOnData;
};

function validTryOn(t: Partial<TryOnData> | undefined): TryOnData | undefined {
  if (
    !t ||
    typeof t.photo !== "string" ||
    !t.photo.startsWith("data:image/jpeg;base64,") ||
    !Array.isArray(t.points) ||
    t.points.length !== POINT_COUNT * 2 ||
    !t.points.every((n) => typeof n === "number" && n >= -0.5 && n <= 1.5)
  ) {
    return undefined;
  }
  const blur = typeof t.blur === "number" && t.blur >= 0 && t.blur <= 5 ? t.blur : 0;
  const quality = t.quality === "soft" || t.quality === "small" ? t.quality : "good";
  return { photo: t.photo, points: t.points, blur, quality };
}

const isIn = (list: readonly string[], v: unknown) => typeof v === "string" && list.includes(v);

function validFeatures(f: Partial<Features> | undefined): Features | undefined {
  if (
    !f ||
    !isIn(EYE_SHAPE_KEYS, f.eyeShape) ||
    !isIn(LIP_KEYS, f.lips) ||
    !isIn(BROW_KEYS, f.brows) ||
    !isIn(CONTRAST_KEYS, f.contrast)
  ) {
    return undefined;
  }
  const text = (t: unknown, max: number) => (typeof t === "string" ? t.slice(0, max) : "");
  return { ...(f as Features), eyeColour: text(f.eyeColour, 40), hairColour: text(f.hairColour, 40), note: text(f.note, 400) };
}

export function loadMyReport(): SavedReport | null {
  try {
    const r = JSON.parse(localStorage.getItem(MY_REPORT_KEY) ?? "null") as SavedReport | null;
    if (
      !r ||
      !getArchetype(r.archetype) ||
      !(UNDERTONE_KEYS as readonly string[]).includes(r.analysis?.undertone) ||
      !(SEASON_KEYS as readonly string[]).includes(r.analysis?.season) ||
      !(FACE_SHAPE_KEYS as readonly string[]).includes(r.analysis?.faceShape)
    ) {
      return null;
    }
    return {
      ...r,
      plan: isPlan(r.plan) ? r.plan : "essential",
      used: {
        glam: Number.isInteger(r.used?.glam) ? Math.max(0, r.used!.glam) : 0,
        outfit: Number.isInteger(r.used?.outfit) ? Math.max(0, r.used!.outfit) : 0,
      },
      outfitPhoto: typeof r.outfitPhoto === "string" && r.outfitPhoto.startsWith("data:image/jpeg;base64,") ? r.outfitPhoto : undefined,
      photo: typeof r.photo === "string" && r.photo.startsWith("data:image/jpeg;base64,") ? r.photo : undefined,
      tryOn: validTryOn(r.tryOn),
      analysis: {
        ...r.analysis,
        signs: (r.analysis.signs ?? []).filter((x) => typeof x === "string"),
        features: validFeatures(r.analysis.features),
      },
    };
  } catch {
    return null;
  }
}

export function saveMyReport(report: SavedReport) {
  try {
    localStorage.setItem(MY_REPORT_KEY, JSON.stringify(report));
  } catch {
    // Storage nearly full: keep the report without the photo.
    try {
      localStorage.setItem(MY_REPORT_KEY, JSON.stringify({ ...report, photo: undefined, tryOn: undefined, outfitPhoto: undefined }));
    } catch {
      /* storage blocked: the report page will say so */
    }
  }
}
