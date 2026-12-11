// Turns the report's pictures into images the PDF can hold (browser only, loaded on demand).
import { renderToStaticMarkup } from "react-dom/server";
import { FaceChart } from "@/components/FaceChart";
import type { TryOnData } from "./face-map";
import { boxAround, fitAspect, REGION } from "./makeup-render";
import type { FaceChartPlan } from "./report";
import type { FaceShapeKey } from "./report-library";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** A face chart drawing as a PNG, 3× its 200×260 drawing size. */
export async function faceChartPng(shape: FaceShapeKey, plan?: FaceChartPlan, background = "#FAF7F2"): Promise<string> {
  const W = 600;
  const H = 780;
  let svg = renderToStaticMarkup(<FaceChart shape={shape} plan={plan} label="" />);
  svg = svg.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" `);
  const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(img, 0, 0, W, H);
  return canvas.toDataURL("image/png");
}

type Box = { x: number; y: number; w: number; h: number };

/** One region of a 4:5 photo, as its own JPEG. */
export async function cropJpeg(src: string, box: Box, outWidth = 700): Promise<string> {
  const img = await loadImage(src);
  const sx = box.x * img.naturalWidth;
  const sy = box.y * img.naturalHeight;
  const sw = box.w * img.naturalWidth;
  const sh = box.h * img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = outWidth;
  canvas.height = Math.round((outWidth * sh) / sw);
  canvas.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.88);
}

/** The eye, lip and cheek close-up boxes, as the try-on shows them. */
export function closeUpBoxes(data: TryOnData) {
  return {
    eyes: fitAspect(boxAround(data.points, REGION.eyes, 0.06, 0.2), 2.2),
    lips: fitAspect(boxAround(data.points, REGION.lips, 0.3, 0.5), 1.6),
    cheek: fitAspect(boxAround(data.points, REGION.cheek, 0.05, 0.05), 1),
  };
}

/** Big pictures (AI photos come back as large PNGs) shrunk to a sensible JPEG for the PDF. */
export async function shrinkJpeg(src: string, maxWidth = 1000): Promise<string> {
  const img = await loadImage(src);
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.88);
}
