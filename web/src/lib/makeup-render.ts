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

/** Grows a box (fractions of a 4:5 photo) to a given display aspect ratio, keeping its centre. */
export function fitAspect(box: { x: number; y: number; w: number; h: number }, aspect: number) {
  let { w, h } = box;
  if ((w * 4) / (h * 5) < aspect) w = (h * 5 * aspect) / 4;
  else h = (w * 4) / (5 * aspect);
  w = Math.min(w, 1);
  h = Math.min(h, 1);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  return { x: Math.max(0, Math.min(1 - w, cx - w / 2)), y: Math.max(0, Math.min(1 - h, cy - h / 2)), w, h };
}

/** Face points around each close-up area. */
export const REGION = {
  eyes: [33, 133, 362, 263, 46, 53, 52, 65, 55, 276, 283, 282, 295, 285, 145, 374],
  lips: [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146],
  cheek: [234, 50, 117, 61, 33, 6, 205],
};
