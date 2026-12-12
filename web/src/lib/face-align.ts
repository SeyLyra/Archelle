// Puts her own face shape back into a makeover picture, in her browser.
// Image models redraw the whole face and drift (rounder cheeks, different eyes or jaw). We find the same
// face points on the makeover and on her real photo, then gently warp the makeover so its jaw, eyes,
// brows, nose, lips and head angle sit exactly where hers are. The makeup, skin and hair stay as made.
import { loadFaceMapper, quietly } from "./face-map";

const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const EYES = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
const BROWS = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46, 300, 293, 334, 296, 336, 285, 295, 282, 283, 276];
const NOSE = [1, 2, 4, 5, 6, 98, 129, 168, 195, 197, 327, 358];
const LIPS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146, 13, 14];
// The outline and features, plus an even spread across the whole face (forehead, cheeks, chin),
// so its proportions are hers everywhere, not just at the edges.
const SPREAD = Array.from({ length: 117 }, (_, k) => k * 4);
const IDS = [...new Set([...OVAL, ...EYES, ...BROWS, ...NOSE, ...LIPS, ...SPREAD])];

type Pt = [number, number];
const U = (r2: number) => (r2 > 0 ? r2 * Math.log(r2) : 0);

/** Solves A x = b (Gaussian elimination with partial pivoting). A is n×n, row-major, changed in place. */
function solve(A: Float64Array, b: Float64Array[], n: number) {
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r * n + c]) > Math.abs(A[p * n + c])) p = r;
    if (p !== c) {
      for (let k = 0; k < n; k++) [A[c * n + k], A[p * n + k]] = [A[p * n + k], A[c * n + k]];
      for (const v of b) [v[c], v[p]] = [v[p], v[c]];
    }
    const d = A[c * n + c] || 1e-12;
    for (let r = c + 1; r < n; r++) {
      const f = A[r * n + c] / d;
      if (!f) continue;
      for (let k = c; k < n; k++) A[r * n + k] -= f * A[c * n + k];
      for (const v of b) v[r] -= f * v[c];
    }
  }
  for (const v of b) {
    for (let r = n - 1; r >= 0; r--) {
      let s = v[r];
      for (let k = r + 1; k < n; k++) s -= A[r * n + k] * v[k];
      v[r] = s / (A[r * n + r] || 1e-12);
    }
  }
}

/** A smooth map that sends each `from` point to its `to` point (thin-plate spline). */
function thinPlate(from: Pt[], to: Pt[], scale: number) {
  const n = from.length;
  const m = n + 3;
  const A = new Float64Array(m * m);
  const bx = new Float64Array(m);
  const by = new Float64Array(m);
  const s2 = scale * scale;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const dx = from[i][0] - from[j][0];
      const dy = from[i][1] - from[j][1];
      A[i * m + j] = U((dx * dx + dy * dy) / s2) + (i === j ? 1e-3 : 0);
    }
    A[i * m + n] = A[n * m + i] = 1;
    A[i * m + n + 1] = A[(n + 1) * m + i] = from[i][0] / scale;
    A[i * m + n + 2] = A[(n + 2) * m + i] = from[i][1] / scale;
    bx[i] = to[i][0];
    by[i] = to[i][1];
  }
  solve(A, [bx, by], m);
  return (x: number, y: number): Pt => {
    let fx = bx[n] + (bx[n + 1] * x) / scale + (bx[n + 2] * y) / scale;
    let fy = by[n] + (by[n + 1] * x) / scale + (by[n + 2] * y) / scale;
    for (let i = 0; i < n; i++) {
      const dx = x - from[i][0];
      const dy = y - from[i][1];
      const u = U((dx * dx + dy * dy) / s2);
      fx += bx[i] * u;
      fy += by[i] * u;
    }
    return [fx, fy];
  };
}

async function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

/**
 * Returns the makeover warped onto her face shape, or null if either face can't be found
 * or the two are too different to match safely (then the makeover is used as made).
 * herPoints: her face points as [x0, y0, …] fractions of the photo the makeover was made from.
 */
export async function alignToHerFace(makeover: string, herPoints: number[]): Promise<string | null> {
  const [mapper, img] = await Promise.all([loadFaceMapper(), loadImage(makeover)]);
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const face = quietly(() => mapper.detect(canvas)).faceLandmarks[0];
  if (!face || face.length < 468 || herPoints.length < 468 * 2) return null;

  const hers: Pt[] = IDS.map((i) => [herPoints[i * 2] * W, herPoints[i * 2 + 1] * H]);
  const made: Pt[] = IDS.map((i) => [face[i].x * W, face[i].y * H]);

  // Too far apart (a different crop or a failed detection): don't risk a strange warp.
  const faceW = Math.hypot(hers[8][0] - hers[28][0], hers[8][1] - hers[28][1]); // ear to ear (454 ↔ 234): OVAL[8], OVAL[28]
  const mean = hers.reduce((s, p, i) => s + Math.hypot(p[0] - made[i][0], p[1] - made[i][1]), 0) / hers.length;
  if (!faceW || mean > faceW * 0.35) return null;

  // The frame edges stay put, so hair and background bend smoothly rather than tear.
  const edge: Pt[] = [];
  for (let k = 0; k <= 4; k++) {
    edge.push([(W * k) / 4, 0], [(W * k) / 4, H], [0, (H * k) / 4], [W, (H * k) / 4]);
  }
  const map = thinPlate([...hers, ...edge], [...made, ...edge], Math.max(W, H));

  // Work out the map on a coarse grid, then fill in between (fast enough for a phone).
  const step = 4;
  const gw = Math.ceil(W / step) + 1;
  const gh = Math.ceil(H / step) + 1;
  const gx = new Float32Array(gw * gh);
  const gy = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const [x, y] = map(i * step, j * step);
      gx[j * gw + i] = x;
      gy[j * gw + i] = y;
    }
  }

  const src = ctx.getImageData(0, 0, W, H).data;
  const out = ctx.createImageData(W, H);
  const o = out.data;
  for (let y = 0; y < H; y++) {
    const j = Math.min(gh - 2, Math.floor(y / step));
    const ty = y / step - j;
    for (let x = 0; x < W; x++) {
      const i = Math.min(gw - 2, Math.floor(x / step));
      const tx = x / step - i;
      const a = j * gw + i;
      const sx = (gx[a] * (1 - tx) + gx[a + 1] * tx) * (1 - ty) + (gx[a + gw] * (1 - tx) + gx[a + gw + 1] * tx) * ty;
      const sy = (gy[a] * (1 - tx) + gy[a + 1] * tx) * (1 - ty) + (gy[a + gw] * (1 - tx) + gy[a + gw + 1] * tx) * ty;
      // Bilinear sample from the makeover.
      const x0 = Math.max(0, Math.min(W - 2, Math.floor(sx)));
      const y0 = Math.max(0, Math.min(H - 2, Math.floor(sy)));
      const fx = Math.max(0, Math.min(1, sx - x0));
      const fy = Math.max(0, Math.min(1, sy - y0));
      const p = (y0 * W + x0) * 4;
      const q = p + W * 4;
      const d = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const top = src[p + c] * (1 - fx) + src[p + 4 + c] * fx;
        const bottom = src[q + c] * (1 - fx) + src[q + 4 + c] * fx;
        o[d + c] = top * (1 - fy) + bottom * fy;
      }
      o[d + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.92);
}
