// The visitor's own report: saved in this browser with its photos, and (text only) on the server under a private link.
import { isPlan, type PlanKey } from "./plans";
import { getArchetype } from "./archetypes";
import type { Analysis } from "./report";
import { POINT_COUNT, type TryOnData } from "./face-map";
import { BROW_KEYS, CHEEKBONE_KEYS, CONTRAST_KEYS, EYE_SHAPE_KEYS, JAW_KEYS, LIP_KEYS, NOSE_KEYS, STANDOUT_KEYS, type Features } from "./report-features";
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
  /** Its private link on the server (/r/slug), and the secret that lets this device change or delete it. */
  slug?: string;
  token?: string;
  /** Where to send her report link (typed while making it), and how that went. */
  email?: string;
  emailed?: "sent" | "not_configured" | "failed";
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
  const standouts = Array.isArray(f.standouts) ? f.standouts.filter((s) => isIn(STANDOUT_KEYS, s)).slice(0, 2) : [];
  return {
    ...(f as Features),
    eyeColour: text(f.eyeColour, 40),
    hairColour: text(f.hairColour, 40),
    note: text(f.note, 400),
    cheekbones: isIn(CHEEKBONE_KEYS, f.cheekbones) ? f.cheekbones : undefined,
    jawline: isIn(JAW_KEYS, f.jawline) ? f.jawline : undefined,
    nose: isIn(NOSE_KEYS, f.nose) ? f.nose : undefined,
    standouts: standouts.length ? standouts : undefined,
  };
}

const LIFE: Record<string, readonly string[]> = {
  climate: ["tropical", "four_seasons", "dry"],
  style: ["casual", "work", "modest", "mixed"],
  height: ["petite", "average", "tall"],
  hairTexture: ["straight", "wavy", "curly", "coily"],
};

/** Checks an archetype and analysis from anywhere (this browser or a request) and keeps only known values. */
export function cleanAnalysis(archetype: unknown, a: Partial<Analysis> | undefined): Analysis | null {
  if (
    typeof archetype !== "string" ||
    !getArchetype(archetype) ||
    !a ||
    !isIn(UNDERTONE_KEYS, a.undertone) ||
    !isIn(SEASON_KEYS, a.season) ||
    !isIn(FACE_SHAPE_KEYS, a.faceShape)
  ) {
    return null;
  }
  const life = a.life && typeof a.life === "object"
    ? Object.fromEntries(Object.entries(a.life).filter(([k, v]) => LIFE[k]?.includes(v as string)))
    : undefined;
  return {
    undertone: a.undertone!,
    season: a.season!,
    faceShape: a.faceShape!,
    signs: (Array.isArray(a.signs) ? a.signs : []).filter((x): x is string => typeof x === "string").slice(0, 5).map((x) => x.slice(0, 160)),
    features: validFeatures(a.features),
    noRed: a.noRed === true || undefined,
    cautions: Array.isArray(a.cautions) ? a.cautions.filter((x): x is string => typeof x === "string").slice(0, 6).map((x) => x.slice(0, 40)) : undefined,
    life: life && Object.keys(life).length ? (life as Analysis["life"]) : undefined,
  };
}

export function loadMyReport(): SavedReport | null {
  try {
    const r = JSON.parse(localStorage.getItem(MY_REPORT_KEY) ?? "null") as SavedReport | null;
    if (!r || !cleanAnalysis(r.archetype, r.analysis)) return null;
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
      analysis: cleanAnalysis(r.archetype, r.analysis)!,
      slug: typeof r.slug === "string" && /^[A-Za-z0-9_-]{16,32}$/.test(r.slug) ? r.slug : undefined,
      token: typeof r.token === "string" && r.token.length <= 64 ? r.token : undefined,
      email: typeof r.email === "string" && r.email.length <= 120 ? r.email : undefined,
      emailed: r.emailed === "sent" || r.emailed === "not_configured" || r.emailed === "failed" ? r.emailed : undefined,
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
