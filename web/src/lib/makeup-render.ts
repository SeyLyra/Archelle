// Helpers for her face points (MediaPipe face mesh numbering), used on her device only.

export type LinerStyle = "wing" | "line" | "smudge" | "none";

/** Bounding box (fractions) around the given points, padded. */
export function boxAround(points: number[], ids: number[], padX: number, padY: number) {
  const xs = ids.map((i) => points[i * 2]);
  const ys = ids.map((i) => points[i * 2 + 1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const w = x1 - x0;
  const h = y1 - y0;
  const bx = Math.max(0, x0 - w * padX);
  const by = Math.max(0, y0 - h * padY);
  return { x: bx, y: by, w: Math.min(1 - bx, w * (1 + 2 * padX)), h: Math.min(1 - by, h * (1 + 2 * padY)) };
}
