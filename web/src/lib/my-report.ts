// The visitor's own report lives in this browser only (no accounts yet).
import { getArchetype } from "./archetypes";
import type { Analysis } from "./report";
import { FACE_SHAPE_KEYS, SEASON_KEYS, UNDERTONE_KEYS } from "./report-library";

export const MY_REPORT_KEY = "archelle-report";

export type SavedReport = { archetype: string; analysis: Analysis; createdAt: string };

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
    return { ...r, analysis: { ...r.analysis, signs: (r.analysis.signs ?? []).filter((x) => typeof x === "string") } };
  } catch {
    return null;
  }
}

export function saveMyReport(report: SavedReport) {
  try {
    localStorage.setItem(MY_REPORT_KEY, JSON.stringify(report));
  } catch {
    /* storage full or blocked: the report page will say so */
  }
}
