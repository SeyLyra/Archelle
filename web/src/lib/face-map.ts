// Finds 478 points on her face with MediaPipe, entirely in her browser, and makes a
// face-centred copy of her photo for the try-on. Nothing here is sent anywhere.

import type { FaceLandmarker } from "@mediapipe/tasks-vision";

/**
 * A face-centred photo plus its face points, as [x0, y0, x1, y1, …] fractions of the photo.
 * blur: how soft the photo is, in pixels, so painted makeup can match it.
 * quality: "soft" when the photo is blurry, "small" when the face is small in the frame.
 */
export type TryOnData = { photo: string; points: number[]; blur?: number; quality?: "good" | "soft" | "small" };

export const POINT_COUNT = 478;
const MAX_HEIGHT = 1200;
const MAX_SOURCE = 3200; // very large camera photos are scaled to this first, to save memory

let landmarker: Promise<FaceLandmarker> | null = null;

/** Loads the face-mapping engine once. Call early so it is ready when needed. */
export function loadFaceMapper(): Promise<FaceLandmarker> {
  landmarker ??= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const files = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
    return FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: "/mediapipe/face_landmarker.task", delegate: "CPU" },
      runningMode: "IMAGE",
      numFaces: 1,
    });
  })();
  landmarker.catch(() => (landmarker = null)); // allow a retry after a failed load
  return landmarker;
}

/** Her original photo at full quality, upright, as a canvas. */
async function loadSource(file: Blob): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SOURCE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

function grey(data: ImageData) {
  const g = new Float32Array(data.width * data.height);
  for (let i = 0; i < g.length; i++) g[i] = data.data[i * 4] * 0.299 + data.data[i * 4 + 1] * 0.587 + data.data[i * 4 + 2] * 0.114;
  return g;
}

/** How much fine detail an image has (variance of the Laplacian). */
function detail(g: Float32Array, w: number, h: number) {
  let sum = 0;
  let sq = 0;
  let n = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w];
      sum += l;
      sq += l * l;
      n++;
    }
  }
  return n ? sq / n - (sum / n) ** 2 : 0;
}

/**
 * Estimates softness by comparing detail before and after a slight blur:
 * a sharp photo loses a lot of detail, an already-soft one hardly changes.
 * Returns an approximate blur radius in pixels.
 */
function estimateBlur(canvas: HTMLCanvasElement, box: { x: number; y: number; w: number; h: number }) {
  const w = Math.max(8, Math.round(box.w));
  const h = Math.max(8, Math.round(box.h));
  const region = document.createElement("canvas");
  region.width = w;
  region.height = h;
  const r = region.getContext("2d", { willReadFrequently: true })!;
  r.drawImage(canvas, box.x, box.y, box.w, box.h, 0, 0, w, h);
  const before = detail(grey(r.getImageData(0, 0, w, h)), w, h);
  const half = document.createElement("canvas");
  half.width = Math.max(4, Math.round(w / 2));
  half.height = Math.max(4, Math.round(h / 2));
  half.getContext("2d")!.drawImage(region, 0, 0, half.width, half.height);
  r.clearRect(0, 0, w, h);
  r.drawImage(half, 0, 0, w, h);
  const after = detail(grey(r.getImageData(0, 0, w, h)), w, h);
  const ratio = before > 0 ? after / before : 1; // ~0.2 sharp … ~0.9 very soft
  return Math.max(0, Math.min(1, (ratio - 0.3) / 0.55)) * 3;
}

/** Gentle unsharp mask: crisper detail without halos. */
function sharpen(canvas: HTMLCanvasElement, amount: number) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const { width: w, height: h } = canvas;
  const img = ctx.getImageData(0, 0, w, h);
  const src = new Uint8ClampedArray(img.data);
  const d = img.data;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const k = i + c;
        const avg =
          (src[k - 4] + src[k + 4] + src[k - w * 4] + src[k + w * 4] + src[k - w * 4 - 4] + src[k - w * 4 + 4] + src[k + w * 4 - 4] + src[k + w * 4 + 4] + src[k]) / 9;
        d[k] = src[k] + amount * (src[k] - avg);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

/** MediaPipe prints harmless "INFO: ..." notes through console.error; keep them out of the error overlay. */
export function quietly<T>(fn: () => T): T {
  const original = console.error;
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].startsWith("INFO:")) return;
    original(...args);
  };
  try {
    return fn();
  } finally {
    console.error = original;
  }
}

/** Returns null when no single, clear face is found. */
export async function makeTryOnData(file: Blob): Promise<TryOnData | null> {
  try {
    const [mapper, img] = await Promise.all([loadFaceMapper(), loadSource(file)]);
    const face = quietly(() => mapper.detect(img)).faceLandmarks[0];
    if (!face || face.length < POINT_COUNT) return null;

    const W = img.width;
    const H = img.height;
    const xs = face.map((p) => p.x * W);
    const ys = face.map((p) => p.y * H);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const fw = maxX - minX;
    const fh = maxY - minY;
    if (fw < 80) return null; // face too small in the photo to paint well

    // Frame the face with room for hair and neck, in a 4:5 portrait.
    let cw = fw * 1.7;
    let ch = cw * 1.25;
    if (ch < fh * 1.6) {
      ch = fh * 1.6;
      cw = ch / 1.25;
    }
    cw = Math.min(cw, W);
    ch = Math.min(ch, H);
    const cx = (minX + maxX) / 2;
    const cy = minY + fh * 0.45;
    const sx = Math.max(0, Math.min(W - cw, cx - cw / 2));
    const sy = Math.max(0, Math.min(H - ch, cy - ch / 2));

    const scale = Math.min(1, MAX_HEIGHT / ch);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(cw * scale);
    canvas.height = Math.round(ch * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, cw, ch, 0, 0, canvas.width, canvas.height);

    // Measure softness on the face itself, then sharpen gently (a little more if soft).
    const faceBox = { x: (minX - sx) * scale, y: (minY - sy) * scale, w: fw * scale, h: fh * scale };
    const blur = estimateBlur(canvas, faceBox);
    sharpen(canvas, blur > 1 ? 0.7 : 0.35);

    const points: number[] = [];
    for (let i = 0; i < POINT_COUNT; i++) {
      points.push(Math.round(((xs[i] - sx) / cw) * 10000) / 10000, Math.round(((ys[i] - sy) / ch) * 10000) / 10000);
    }
    const quality = fw < 260 ? "small" : blur > 1.6 ? "soft" : "good";
    return {
      photo: canvas.toDataURL("image/jpeg", 0.9),
      points,
      // Measured on this photo's own pixels. Sharpening recovers some crispness, so soften makeup a bit less.
      blur: Math.round(blur * 0.7 * 100) / 100,
      quality,
    };
  } catch {
    return null;
  }
}
