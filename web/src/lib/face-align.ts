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
type Pixels = { data: Uint8ClampedArray; w: number; h: number };

// The forehead: face points stop around the middle of it, so the hairline is found from the picture
// itself, by walking up from these top-of-face points until skin turns into hair.
const TOP = [109, 67, 10, 297, 338];
const FOREHEAD_SKIN = [151, 9, 108, 337];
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

/** Mean colour of a small square around (x, y), or null when it falls off the picture. */
function colourAt(img: Pixels, x: number, y: number, r: number): [number, number, number] | null {
  const x0 = Math.round(x - r);
  const y0 = Math.round(y - r);
  const x1 = Math.round(x + r);
  const y1 = Math.round(y + r);
  if (x0 < 0 || y0 < 0 || x1 >= img.w || y1 >= img.h) return null;
  let R = 0;
  let G = 0;
  let B = 0;
  let n = 0;
  for (let yy = y0; yy <= y1; yy++) {
    for (let xx = x0; xx <= x1; xx++) {
      const p = (yy * img.w + xx) * 4;
      R += img.data[p];
      G += img.data[p + 1];
      B += img.data[p + 2];
      n++;
    }
  }
  return [R / n, G / n, B / n];
}

const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * Where her hairline is above each TOP point (null where it can't be told, e.g. a fringe covers it).
 * pt(i) gives face point i in pixels.
 */
export function findHairline(img: Pixels, pt: (i: number) => Pt): (Pt | null)[] {
  const faceH = Math.hypot(pt(10)[0] - pt(152)[0], pt(10)[1] - pt(152)[1]);
  const r = Math.max(1, faceH * 0.008);
  const refs = FOREHEAD_SKIN.map((i) => colourAt(img, pt(i)[0], pt(i)[1], r)).filter(Boolean) as number[][];
  if (refs.length < 2) return TOP.map(() => null);
  const skin = [0, 1, 2].map((c) => refs.reduce((s, v) => s + v[c], 0) / refs.length);
  const spread = Math.max(...refs.map((v) => far(v, skin)));
  const limit = Math.max(40, spread * 2.5);
  const step = Math.max(1, faceH * 0.005);
  const run = Math.ceil((faceH * 0.03) / step); // hair has to carry on for a bit, not just a shadow or a stray strand
  const centre = pt(168);
  return TOP.map((id) => {
    const start = pt(id);
    const len = Math.hypot(start[0] - centre[0], start[1] - centre[1]) || 1;
    const dir: Pt = [(start[0] - centre[0]) / len, (start[1] - centre[1]) / len];
    let first = -1;
    let count = 0;
    for (let k = 0; k * step < faceH * 0.6; k++) {
      const x = start[0] + dir[0] * k * step;
      const y = start[1] + dir[1] * k * step;
      const c = colourAt(img, x, y, r);
      if (!c) return null;
      if (far(c, skin) > limit) {
        if (first < 0) first = k;
        if (++count >= run) {
          if (first < 3) return null; // already hair at the face point: a fringe, can't tell
          return [start[0] + dir[0] * first * step, start[1] + dir[1] * first * step];
        }
      } else {
        first = -1;
        count = 0;
      }
    }
    return null;
  });
}

function pixelsOf(img: HTMLImageElement): Pixels {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  return { data: g.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
}

/** A position folded back inside 0…max, like a mirror at each edge. */
function mirror(v: number, max: number) {
  if (max <= 0) return 0;
  const p = 2 * max;
  const m = ((v % p) + p) % p;
  return m > max ? p - m : m;
}

/** One channel, blurred with three box passes (close to a gaussian). */
function blur(a: Float32Array, W: number, H: number, r: number): Float32Array {
  const n = 2 * r + 1;
  let src: Float32Array = a;
  const tmp = new Float32Array(W * H);
  let dst: Float32Array = new Float32Array(W * H);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < H; y++) {
      const row = y * W;
      let s = 0;
      for (let k = -r; k <= r; k++) s += src[row + Math.min(W - 1, Math.max(0, k))];
      for (let x = 0; x < W; x++) {
        tmp[row + x] = s / n;
        s += src[row + Math.min(W - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < W; x++) {
      let s = 0;
      for (let k = -r; k <= r; k++) s += tmp[Math.min(H - 1, Math.max(0, k)) * W + x];
      for (let y = 0; y < H; y++) {
        dst[y * W + x] = s / n;
        s += tmp[Math.min(H - 1, y + r + 1) * W + x] - tmp[Math.max(0, y - r) * W + x];
      }
    }
    if (pass === 0) {
      src = dst;
      dst = new Float32Array(W * H);
    } else {
      [src, dst] = [dst, src];
    }
  }
  return src;
}

/** The largest (or smallest) value within r pixels, across then down. */
function spread(a: Float32Array, W: number, H: number, r: number, largest: boolean) {
  const pick = largest ? Math.max : Math.min;
  const t = new Float32Array(W * H);
  const o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      let v = a[row + x];
      for (let k = Math.max(0, x - r); k <= Math.min(W - 1, x + r); k++) v = pick(v, a[row + k]);
      t[row + x] = v;
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let v = t[y * W + x];
      for (let k = Math.max(0, y - r); k <= Math.min(H - 1, y + r); k++) v = pick(v, t[k * W + x]);
      o[y * W + x] = v;
    }
  }
  return o;
}

function channel(d: Uint8ClampedArray, c: number) {
  const out = new Float32Array(d.length / 4);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + c];
  return out;
}

/** A soft mask (0–1) drawn from her face points. */
function mask(W: number, H: number, feather: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = g.strokeStyle = "#fff";
  g.lineJoin = g.lineCap = "round";
  draw(g);
  return blur(channel(g.getImageData(0, 0, W, H).data, 3), W, H, Math.max(1, Math.round(feather)));
}

const LEFT_EYE = [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7];
const RIGHT_EYE = [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249];
const LEFT_BROW = [70, 63, 105, 66, 107];
const RIGHT_BROW = [300, 293, 334, 296, 336];

/**
 * Her real face with the makeup on top. The makeover gives the colour (foundation glow, blush, contour, lips)
 * and the eyes (liner, lashes, brows); her own photo gives everything that makes her herself: skin texture,
 * the exact shape of her nose and lips, moles, lines and expression. Hair and background stay as made.
 */
function keepHerFace(out: Uint8ClampedArray, photo: Uint8ClampedArray, W: number, H: number, pt: (i: number) => Pt, faceW: number) {
  const poly = (g: CanvasRenderingContext2D, ids: number[]) => {
    g.beginPath();
    ids.forEach((i, k) => (k ? g.lineTo(...pt(i)) : g.moveTo(...pt(i))));
    g.closePath();
  };
  const line = (g: CanvasRenderingContext2D, ids: number[]) => {
    g.beginPath();
    ids.forEach((i, k) => (k ? g.lineTo(...pt(i)) : g.moveTo(...pt(i))));
  };
  const faceMask = mask(W, H, faceW * 0.025, (g) => {
    poly(g, OVAL);
    g.fill();
  });
  const eyeMask = mask(W, H, faceW * 0.02, (g) => {
    for (const eye of [LEFT_EYE, RIGHT_EYE]) {
      poly(g, eye);
      g.fill();
      g.lineWidth = faceW * 0.09; // the lid, liner and lashes around the eye
      g.stroke();
    }
    // Brows: only inside her own brow line, so they get filled and groomed but keep her shape and length.
    g.lineWidth = faceW * 0.032;
    for (const brow of [LEFT_BROW, RIGHT_BROW]) {
      line(g, brow);
      g.stroke();
    }
  });
  // The eye openings themselves (iris and whites): always hers, never recoloured.
  const openMask = mask(W, H, faceW * 0.006, (g) => {
    for (const eye of [LEFT_EYE, RIGHT_EYE]) {
      poly(g, eye);
      g.fill();
    }
  });
  const lipMask = mask(W, H, faceW * 0.015, (g) => {
    poly(g, [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146]);
    g.fill();
  });
  // Fine strands of hair across her face in her photo: thin dark lines on her skin, smoothed away the way a
  // retoucher would (a "closing": every thin dark line is filled from the skin on either side of it).
  // Her eyes, lashes, brows, nostrils and the line between her lips are left exactly as they are.
  const keep = mask(W, H, faceW * 0.01, (g) => {
    for (const eye of [LEFT_EYE, RIGHT_EYE]) {
      poly(g, eye);
      g.fill();
      g.lineWidth = faceW * 0.1;
      g.stroke();
    }
    g.lineWidth = faceW * 0.07;
    for (const brow of [LEFT_BROW, RIGHT_BROW]) {
      line(g, brow);
      g.stroke();
    }
    g.lineWidth = faceW * 0.03;
    poly(g, [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95]);
    g.stroke();
    for (const n of [79, 309, 2]) {
      g.beginPath();
      g.arc(...pt(n), faceW * 0.04, 0, Math.PI * 2);
      g.fill();
    }
  });
  const rc = Math.max(2, Math.round(faceW * 0.016));
  const closed = [0, 1, 2].map((c) => spread(spread(channel(photo, c), W, H, rc, true), W, H, rc, false));
  const strand = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const lifted = 0.3 * (closed[0][i] - photo[i * 4]) + 0.59 * (closed[1][i] - photo[i * 4 + 1]) + 0.11 * (closed[2][i] - photo[i * 4 + 2]);
    strand[i] = Math.max(0, Math.min(1, (lifted - 7) / 10)) * (faceMask[i] / 255) * (1 - keep[i] / 255);
  }
  // Grow the found strands a touch to catch their soft edges, then fill them from the clean skin nearby.
  const grown = blur(spread(strand, W, H, 1, true), W, H, 1);
  const clear = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) clear[i] = 1 - Math.min(1, grown[i] * 1.5);
  const rf = rc * 2;
  const clearNear = blur(clear, W, H, rf);
  const fill = [0, 1, 2].map((c) => {
    const v = channel(photo, c);
    for (let i = 0; i < v.length; i++) v[i] *= clear[i];
    const b = blur(v, W, H, rf);
    for (let i = 0; i < b.length; i++) b[i] = clearNear[i] > 0.05 ? b[i] / clearNear[i] : closed[c][i];
    return b;
  });
  // Only paint where the pixel really is darker than the skin around it, as a hair is. Skin texture and shine
  // (a glowing forehead, pores) are as often lighter as darker, so they keep their texture instead of turning
  // into a flat, smooth patch. Where hair is so thick that the skin nearby is hairy too, a pixel far darker
  // than her usual skin is hair as well. And never paint where there is no clean skin nearby to take colour from.
  const refLum = [...FOREHEAD_SKIN, 50, 280, 205, 425]
    .map((i) => colourAt({ data: photo, w: W, h: H }, pt(i)[0], pt(i)[1], Math.max(1, faceW * 0.01)))
    .filter(Boolean)
    .map((v) => 0.3 * v![0] + 0.59 * v![1] + 0.11 * v![2])
    .sort((a, b) => a - b);
  const skinLum = refLum.length >= 3 ? refLum[Math.floor(refLum.length / 2)] : null;
  for (let i = 0; i < W * H; i++) {
    const p = 0.3 * photo[i * 4] + 0.59 * photo[i * 4 + 1] + 0.11 * photo[i * 4 + 2];
    const darker = 0.3 * fill[0][i] + 0.59 * fill[1][i] + 0.11 * fill[2][i] - p;
    const local = Math.max(0, Math.min(1, (darker - 2) / 6));
    const overall = skinLum === null ? 0 : Math.max(0, Math.min(1, (skinLum - p - 25) / 15));
    const gate = Math.max(local * Math.min(1, clearNear[i] / 0.1), overall);
    clear[i] = 1 - (1 - clear[i]) * gate;
  }
  const her = new Uint8ClampedArray(photo);
  for (let i = 0; i < W * H; i++) {
    const m = 1 - clear[i];
    if (m <= 0) continue;
    for (let c = 0; c < 3; c++) her[i * 4 + c] = photo[i * 4 + c] + m * (fill[c][i] - photo[i * 4 + c]);
  }

  // Only her skin comes back, not hair that falls across her face in her photo.
  const refs = [...FOREHEAD_SKIN, 50, 280, 205, 425]
    .map((i) => colourAt({ data: her, w: W, h: H }, pt(i)[0], pt(i)[1], Math.max(1, faceW * 0.01)))
    .filter(Boolean) as number[][];
  if (refs.length < 3) return;
  const skin = [0, 1, 2].map((c) => refs.reduce((t, v) => t + v[c], 0) / refs.length);
  const skinness = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const d = far([her[i * 4], her[i * 4 + 1], her[i * 4 + 2]], skin);
    skinness[i] = Math.max(0, Math.min(1, (95 - d) / 45));
  }
  // And where the makeover shows skin (not hair it let fall over the face), measured against its own skin.
  const madeRefs = [...FOREHEAD_SKIN, 50, 280, 205, 425]
    .map((i) => colourAt({ data: out, w: W, h: H }, pt(i)[0], pt(i)[1], Math.max(1, faceW * 0.01)))
    .filter(Boolean) as number[][];
  if (madeRefs.length < 3) return;
  const madeSkin = [0, 1, 2].map((c) => madeRefs.reduce((t, v) => t + v[c], 0) / madeRefs.length);
  const madeSkinness = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const d = far([out[i * 4], out[i * 4 + 1], out[i * 4 + 2]], madeSkin);
    madeSkinness[i] = Math.max(0, Math.min(1, (95 - d) / 45));
  }
  const rS = Math.max(2, Math.round(faceW * 0.012));
  const smallMade = [0, 1, 2].map((c) => blur(channel(out, c), W, H, rS));
  const smallHer = [0, 1, 2].map((c) => blur(channel(her, c), W, H, rS));
  // Thin strands of hair are fine dark lines: much darker than the skin around them.
  for (let i = 0; i < W * H; i++) {
    const dark = 0.3 * (her[i * 4] - smallHer[0][i]) + 0.59 * (her[i * 4 + 1] - smallHer[1][i]) + 0.11 * (her[i * 4 + 2] - smallHer[2][i]);
    skinness[i] *= Math.max(0, Math.min(1, (dark + 28) / 14));
  }
  const isSkin = blur(skinness, W, H, Math.max(1, Math.round(faceW * 0.006)));

  // The makeup as broad colour only (foundation, glow, blush, bronzer): the difference between the two
  // pictures blurred so wide that no feature shape (nose, lips, eyes) can come through. Measured on clear skin
  // inside the face only, so hair, eyes and brows don't stain it.
  const weight = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    weight[i] = (faceMask[i] / 255) * isSkin[i] * madeSkinness[i] * (1 - eyeMask[i] / 255) * (1 - lipMask[i] / 255);
  }
  const rB = Math.max(4, Math.round(faceW * 0.05));
  const wB = blur(weight, W, H, rB);
  const wide = (d: Uint8ClampedArray, c: number) => {
    const v = channel(d, c);
    for (let i = 0; i < v.length; i++) v[i] *= weight[i];
    const b = blur(v, W, H, rB);
    for (let i = 0; i < b.length; i++) b[i] = wB[i] > 1e-3 ? b[i] / wB[i] : 0;
    return b;
  };
  const wideMade = [0, 1, 2].map((c) => wide(out, c));
  const wideHer = [0, 1, 2].map((c) => wide(her, c));
  // Down the nose the makeup is fine lines of light and shadow (contour and highlight), so a finer colour layer.
  const noseMask = mask(W, H, faceW * 0.02, (g) => {
    g.lineWidth = faceW * 0.16;
    line(g, [168, 6, 197, 195, 5, 4, 1]);
    g.stroke();
  });
  const rN = Math.max(2, Math.round(faceW * 0.018));
  const noseMade = [0, 1, 2].map((c) => blur(channel(out, c), W, H, rN));
  const noseHer = [0, 1, 2].map((c) => blur(channel(her, c), W, H, rN));

  const lum = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b;
  const real = [0, 0, 0];
  for (let i = 0; i < W * H; i++) {
    const f = faceMask[i] / 255;
    if (f <= 0) continue;
    const e = eyeMask[i] / 255;
    const lip = lipMask[i] / 255;
    const k = Math.max(isSkin[i] * clear[i], lip); // her own photo here, not a strand of hair
    const d = i * 4;
    // The broad makeup colour (foundation, blush, bronzer). Its tint comes through, but her skin keeps its own
    // depth: image models brighten and even out skin, and lighter skin alone makes her look like someone else.
    const wideRaw = [0, 1, 2].map((c) => (wB[i] > 0.02 ? wideMade[c][i] - wideHer[c][i] : 0));
    const wideLight = lum(wideRaw[0], wideRaw[1], wideRaw[2]);
    const lightFix = Math.max(-14, Math.min(6, wideLight)) - wideLight;
    const nose = (noseMask[i] / 255) * (1 - lip);
    // Lids and brows: the eyeshadow and brow colour, as a fine colour layer over her own lid and brow texture.
    const lid = e * (1 - openMask[i] / 255) * (1 - lip - nose);
    for (let c = 0; c < 3; c++) {
      const wideDelta = Math.max(-35, Math.min(35, wideRaw[c] + lightFix));
      const noseDelta = Math.max(-40, Math.min(40, noseMade[c][i] - noseHer[c][i]));
      const lidDelta = Math.max(-60, Math.min(60, smallMade[c][i] - smallHer[c][i]));
      // Lip colour follows her own lip line closely; down the nose, finer contour and highlight.
      const delta = lip * (smallMade[c][i] - smallHer[c][i]) + nose * noseDelta + lid * lidDelta + (1 - lip - nose - lid) * wideDelta;
      // Her photo with the makeup on; where a strand of her hair crosses her face, the makeover (at her skin depth).
      real[c] = k * (her[d + c] + delta) + (1 - k) * (out[d + c] + (1 - lip - nose - lid) * (wideDelta - wideRaw[c]));
    }
    // Around the eyes and brows: her own eyes, plus whatever the makeover made darker (liner, lashes, brows, shadow).
    if (e > 0) {
      const darker = lum(real[0], real[1], real[2]) - lum(out[d], out[d + 1], out[d + 2]);
      const w = e * Math.max(0, Math.min(1, (darker - 6) / 30));
      for (let c = 0; c < 3; c++) real[c] = real[c] * (1 - w) + out[d + c] * w;
    }
    for (let c = 0; c < 3; c++) out[d + c] = out[d + c] * (1 - f) + real[c] * f;
  }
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
 * herPhoto: that photo, so her hairline (and so her forehead height) can be matched too.
 */
export async function alignToHerFace(makeover: string, herPoints: number[], herPhoto?: string): Promise<string | null> {
  const [mapper, img, mine] = await Promise.all([loadFaceMapper(), loadImage(makeover), herPhoto ? loadImage(herPhoto).catch(() => null) : null]);
  // The makeover (W × H) can come back in a different shape from her photo (a square for a 4:5 photo, say).
  // The result always has her photo's shape (OW × OH), so her face is never stretched or squeezed.
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  const OW = W;
  const OH = mine ? Math.round((W * mine.naturalHeight) / mine.naturalWidth) : H;
  const source = document.createElement("canvas");
  source.width = W;
  source.height = H;
  const sctx = source.getContext("2d", { willReadFrequently: true })!;
  sctx.drawImage(img, 0, 0);
  const face = quietly(() => mapper.detect(source)).faceLandmarks[0];
  if (!face || face.length < 468 || herPoints.length < 468 * 2) return null;

  const hers: Pt[] = IDS.map((i) => [herPoints[i * 2] * OW, herPoints[i * 2 + 1] * OH]);
  const made: Pt[] = IDS.map((i) => [face[i].x * W, face[i].y * H]);

  // The best plain move, turn and resize from her frame to the makeover's (no stretching).
  const n = hers.length;
  const hc = hers.reduce((t, p) => [t[0] + p[0] / n, t[1] + p[1] / n], [0, 0]);
  const mc = made.reduce((t, p) => [t[0] + p[0] / n, t[1] + p[1] / n], [0, 0]);
  let sa = 0;
  let sb = 0;
  let ss = 0;
  hers.forEach((p, i) => {
    const hx = p[0] - hc[0];
    const hy = p[1] - hc[1];
    const mx = made[i][0] - mc[0];
    const my = made[i][1] - mc[1];
    sa += hx * mx + hy * my;
    sb += hx * my - hy * mx;
    ss += hx * hx + hy * hy;
  });
  if (!ss) return null;
  const ca = sa / ss;
  const cb = sb / ss;
  const fit = (p: Pt): Pt => [mc[0] + ca * (p[0] - hc[0]) - cb * (p[1] - hc[1]), mc[1] + cb * (p[0] - hc[0]) + ca * (p[1] - hc[1])];

  // Too different in shape after that (a failed detection or a different pose): don't risk a strange warp.
  const faceW = Math.hypot(hers[8][0] - hers[28][0], hers[8][1] - hers[28][1]); // ear to ear (454 ↔ 234): OVAL[8], OVAL[28]
  const scale = Math.hypot(ca, cb);
  const off = hers.reduce((t, p, i) => t + Math.hypot(fit(p)[0] - made[i][0], fit(p)[1] - made[i][1]), 0) / n;
  if (!faceW || off > faceW * scale * 0.25) return null;

  // Her forehead height: put the makeover's hairline where hers is, where both can be seen clearly.
  if (mine) {
    const her = pixelsOf(mine);
    const hl = findHairline(her, (i) => [herPoints[i * 2] * her.w, herPoints[i * 2 + 1] * her.h]);
    const ml = findHairline({ data: sctx.getImageData(0, 0, W, H).data, w: W, h: H }, (i) => [face[i].x * W, face[i].y * H]);
    TOP.forEach((id, k) => {
      const a = hl[k];
      const b = ml[k];
      if (!a || !b) return;
      const hs: Pt = [herPoints[id * 2] * OW, herPoints[id * 2 + 1] * OH];
      const ms: Pt = [face[id].x * W, face[id].y * H];
      const ha: Pt = [(a[0] / her.w) * OW, (a[1] / her.h) * OH];
      const dh = Math.hypot(ha[0] - hs[0], ha[1] - hs[1]) * scale;
      const dm = Math.hypot(b[0] - ms[0], b[1] - ms[1]);
      if (dh / dm > 0.4 && dh / dm < 2.5) {
        hers.push(ha);
        made.push(b);
      }
    });
  }

  // The frame edges follow the plain fit, so hair and background move smoothly and are never stretched.
  const edge: Pt[] = [];
  for (let k = 0; k <= 4; k++) {
    edge.push([(OW * k) / 4, 0], [(OW * k) / 4, OH], [0, (OH * k) / 4], [OW, (OH * k) / 4]);
  }
  const map = thinPlate([...hers, ...edge], [...made, ...edge.map(fit)], Math.max(OW, OH));

  // Work out the map on a coarse grid, then fill in between (fast enough for a phone).
  const step = 4;
  const gw = Math.ceil(OW / step) + 1;
  const gh = Math.ceil(OH / step) + 1;
  const gx = new Float32Array(gw * gh);
  const gy = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const [x, y] = map(i * step, j * step);
      gx[j * gw + i] = x;
      gy[j * gw + i] = y;
    }
  }

  const src = sctx.getImageData(0, 0, W, H).data;
  const canvas = document.createElement("canvas");
  canvas.width = OW;
  canvas.height = OH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const out = ctx.createImageData(OW, OH);
  const o = out.data;
  for (let y = 0; y < OH; y++) {
    const j = Math.min(gh - 2, Math.floor(y / step));
    const ty = y / step - j;
    for (let x = 0; x < OW; x++) {
      const i = Math.min(gw - 2, Math.floor(x / step));
      const tx = x / step - i;
      const a = j * gw + i;
      const sx = (gx[a] * (1 - tx) + gx[a + 1] * tx) * (1 - ty) + (gx[a + gw] * (1 - tx) + gx[a + gw + 1] * tx) * ty;
      const sy = (gy[a] * (1 - tx) + gy[a + 1] * tx) * (1 - ty) + (gy[a + gw] * (1 - tx) + gy[a + gw + 1] * tx) * ty;
      // Bilinear sample from the makeover. Past its edge (the top of her head, say), mirror the picture back
      // in, so hair continues with its own texture instead of one row of pixels stretched into stripes.
      const rx = mirror(sx, W - 1);
      const ry = mirror(sy, H - 1);
      const x0 = Math.max(0, Math.min(W - 2, Math.floor(rx)));
      const y0 = Math.max(0, Math.min(H - 2, Math.floor(ry)));
      const fx = Math.max(0, Math.min(1, rx - x0));
      const fy = Math.max(0, Math.min(1, ry - y0));
      const p = (y0 * W + x0) * 4;
      const q = p + W * 4;
      const d = (y * OW + x) * 4;
      for (let c = 0; c < 3; c++) {
        const top = src[p + c] * (1 - fx) + src[p + 4 + c] * fx;
        const bottom = src[q + c] * (1 - fx) + src[q + 4 + c] * fx;
        o[d + c] = top * (1 - fy) + bottom * fy;
      }
      o[d + 3] = 255;
    }
  }
  if (mine) {
    const c = document.createElement("canvas");
    c.width = OW;
    c.height = OH;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(mine, 0, 0, OW, OH);
    keepHerFace(o, g.getImageData(0, 0, OW, OH).data, OW, OH, (i) => [herPoints[i * 2] * OW, herPoints[i * 2 + 1] * OH], faceW);
  }
  ctx.putImageData(out, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.92);
}

/**
 * Puts her made-over face (from a makeover already matched to her face) onto another picture of her,
 * such as the outfit photo, where an image model redrew her face. The face is shaped to that picture's
 * head angle and size and matched to its lighting; hair, clothes and background stay as they are.
 * source: the makeover; sourcePoints: her face points in it, as [x0, y0, …] fractions.
 * Returns null when no face is found in the target (then it is used as made).
 */
export async function putHerFace(target: string, source: string, sourcePoints: number[]): Promise<string | null> {
  const [mapper, timg, simg] = await Promise.all([loadFaceMapper(), loadImage(target), loadImage(source)]);
  if (sourcePoints.length < 468 * 2) return null;
  const W = timg.naturalWidth;
  const H = timg.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(timg, 0, 0);
  const tf = quietly(() => mapper.detect(canvas)).faceLandmarks[0];
  if (!tf || tf.length < 468) return null;
  const src = pixelsOf(simg);
  const tp = (i: number): Pt => [tf[i].x * W, tf[i].y * H];
  const sp = (i: number): Pt => [sourcePoints[i * 2] * src.w, sourcePoints[i * 2 + 1] * src.h];
  const faceW = Math.hypot(tp(454)[0] - tp(234)[0], tp(454)[1] - tp(234)[1]);
  if (faceW < 40) return null; // too small to matter, or a bad detection

  const map = thinPlate(IDS.map(tp), IDS.map(sp), Math.max(W, H));

  // Her face inside the outline, drawn a little inside its edge so the jaw line, hairline and ears stay as made.
  const centre = tp(168);
  const inset = (i: number): Pt => {
    const [x, y] = tp(i);
    return [centre[0] + (x - centre[0]) * 0.93, centre[1] + (y - centre[1]) * 0.93];
  };
  const faceMask = mask(W, H, faceW * 0.035, (g) => {
    g.beginPath();
    OVAL.forEach((i, k) => (k ? g.lineTo(...inset(i)) : g.moveTo(...inset(i))));
    g.closePath();
    g.fill();
  });

  // Match the picture's light: compare the same patches of skin in both.
  const tdata = ctx.getImageData(0, 0, W, H);
  const tpx: Pixels = { data: tdata.data, w: W, h: H };
  const patches = [...FOREHEAD_SKIN, 50, 280, 205, 425];
  const tMean = [0, 0, 0];
  const sMean = [0, 0, 0];
  let n = 0;
  for (const i of patches) {
    const a = colourAt(tpx, ...tp(i), Math.max(1, faceW * 0.02));
    const b = colourAt(src, ...sp(i), Math.max(1, (faceW * 0.02 * src.w) / W));
    if (!a || !b) continue;
    for (let c = 0; c < 3; c++) {
      tMean[c] += a[c];
      sMean[c] += b[c];
    }
    n++;
  }
  const shift = [0, 1, 2].map((c) => (n ? Math.max(-30, Math.min(30, (tMean[c] - sMean[c]) / n)) : 0));

  const xs = OVAL.map((i) => tp(i)[0]);
  const ys = OVAL.map((i) => tp(i)[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs) - faceW * 0.1));
  const x1 = Math.min(W - 1, Math.ceil(Math.max(...xs) + faceW * 0.1));
  const y0 = Math.max(0, Math.floor(Math.min(...ys) - faceW * 0.1));
  const y1 = Math.min(H - 1, Math.ceil(Math.max(...ys) + faceW * 0.1));
  const o = tdata.data;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const m = faceMask[y * W + x] / 255;
      if (m <= 0) continue;
      const [sx, sy] = map(x, y);
      if (sx < 0 || sy < 0 || sx >= src.w - 1 || sy >= src.h - 1) continue;
      const xi = Math.floor(sx);
      const yi = Math.floor(sy);
      const fx = sx - xi;
      const fy = sy - yi;
      const p = (yi * src.w + xi) * 4;
      const q = p + src.w * 4;
      const d = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const v = (src.data[p + c] * (1 - fx) + src.data[p + 4 + c] * fx) * (1 - fy) + (src.data[q + c] * (1 - fx) + src.data[q + 4 + c] * fx) * fy;
        o[d + c] = o[d + c] * (1 - m) + (v + shift[c]) * m;
      }
    }
  }
  ctx.putImageData(tdata, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.92);
}
