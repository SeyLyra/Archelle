// Paints one makeup look onto her try-on photo and returns a JPEG data URL (browser only).
import type { TryOnData } from "./face-map";
import { paintLook, type LinerStyle } from "./makeup-render";
import type { EyeShape } from "./report-features";
import type { MakeupLook, Report } from "./report";

/** The look's liner, adapted to her eye shape (a smooth monolid shows a soft smudge best). */
export const defaultLiner = (l: MakeupLook, eye?: EyeShape): LinerStyle =>
  !l.chart.liner ? "none" : l.chart.wing ? "wing" : eye === "monolid" ? "smudge" : "line";

/** Which of her two try-on lip shades a look uses. */
export const defaultLip = (report: Report, l: MakeupLook): "everyday" | "statement" =>
  l.chart.lips === report.tryOn.statement.hex ? "statement" : "everyday";

const cache = new Map<string, HTMLImageElement>();
async function loadPhoto(src: string) {
  let img = cache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    await img.decode();
    cache.clear();
    cache.set(src, img);
  }
  return img;
}

export async function paintLookImage(
  report: Report,
  data: TryOnData,
  look: MakeupLook,
  liner: LinerStyle = defaultLiner(look, report.features?.keys.eyeShape),
  lip: "everyday" | "statement" = defaultLip(report, look),
): Promise<string> {
  const keys = report.features?.keys;
  const img = await loadPhoto(data.photo);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  paintLook(ctx, data.points, {
    lips: lip === "statement" ? report.tryOn.statement.hex : report.tryOn.everyday.hex,
    liner: report.tryOn.liner.hex,
    linerStyle: liner,
    lid: look.chart.lid,
    crease: look.chart.crease,
    blush: look.chart.blush,
    contour: look.chart.contour,
    highlight: look.chart.highlight,
    faceShape: report.faceShape.key,
    eyeShape: keys?.eyeShape,
    lipShape: keys?.lips,
    contrast: keys?.contrast,
    photoBlur: data.blur ?? 0,
  });
  return canvas.toDataURL("image/jpeg", 0.9);
}
