// Finds 478 points on her face with MediaPipe, entirely in her browser, and makes a
// face-centred copy of her photo for the try-on. Nothing here is sent anywhere.

import type { FaceLandmarker } from "@mediapipe/tasks-vision";

/** A face-centred photo plus its face points, as [x0, y0, x1, y1, …] fractions of the photo. */
export type TryOnData = { photo: string; points: number[] };

export const POINT_COUNT = 478;
const MAX_HEIGHT = 900;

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

async function loadImage(url: string) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

/** Returns null when no single, clear face is found. */
export async function makeTryOnData(photoUrl: string): Promise<TryOnData | null> {
  try {
    const [mapper, img] = await Promise.all([loadFaceMapper(), loadImage(photoUrl)]);
    const face = mapper.detect(img).faceLandmarks[0];
    if (!face || face.length < POINT_COUNT) return null;

    const W = img.naturalWidth;
    const H = img.naturalHeight;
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
    canvas.getContext("2d")!.drawImage(img, sx, sy, cw, ch, 0, 0, canvas.width, canvas.height);

    const points: number[] = [];
    for (let i = 0; i < POINT_COUNT; i++) {
      points.push(Math.round(((xs[i] - sx) / cw) * 10000) / 10000, Math.round(((ys[i] - sy) / ch) * 10000) / 10000);
    }
    return { photo: canvas.toDataURL("image/jpeg", 0.86), points };
  } catch {
    return null;
  }
}
