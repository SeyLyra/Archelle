// Paints a makeup look onto her photo using MediaPipe face points. Runs in her browser only.
// Point numbers follow MediaPipe's face mesh. "Left"/"right" here mean as seen in the photo.

import type { Contrast, EyeShape, Lips } from "./report-features";
import type { FaceShapeKey } from "./report-library";

export type LinerStyle = "wing" | "line" | "smudge" | "none";

export type MakeupPlan = {
  lips?: string;
  liner?: string;
  linerStyle: LinerStyle;
  lid?: string;
  crease?: string;
  blush?: string;
  contour?: string;
  highlight: boolean;
  faceShape: FaceShapeKey;
  /** Her features, so the liner, lip line and strength suit her face. */
  eyeShape?: EyeShape;
  lipShape?: Lips;
  contrast?: Contrast;
  /** How soft her photo is (px); crisp makeup edges are softened to match. */
  photoBlur?: number;
};

/** Wing angle and length for each eye shape (lift: 0 = flat, 1 = straight up). */
const WING: Record<EyeShape, { lift: number; length: number }> = {
  almond: { lift: 0.53, length: 0.3 },
  round: { lift: 0.42, length: 0.38 }, // longer and flatter, to elongate
  hooded: { lift: 0.62, length: 0.26 }, // steeper so it shows above the fold
  monolid: { lift: 0.5, length: 0.32 },
  downturned: { lift: 0.72, length: 0.3 }, // lifts the outer corner
  upturned: { lift: 0.32, length: 0.22 }, // short and nearly level
};

/** Liner thickness for each eye shape (hooded: thin so it doesn't vanish; monolid: thicker so it shows). */
const LINER_WEIGHT: Record<EyeShape, number> = {
  almond: 1,
  round: 1,
  hooded: 0.75,
  monolid: 1.45,
  downturned: 1,
  upturned: 0.9,
};

/** How far to move the lip line outwards (+) or inwards (−), as a share of lip height. */
const LIP_LINE: Record<Lips, { upper: number; lower: number }> = {
  full: { upper: -0.03, lower: -0.03 },
  balanced: { upper: 0, lower: 0 },
  thin_upper: { upper: 0.1, lower: 0 },
  thin: { upper: 0.07, lower: 0.06 },
};

const STRENGTH: Record<Contrast, number> = { low: 0.82, medium: 1, high: 1.15 };

const LIPS_OUTER = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const LIPS_INNER = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];

type Side = {
  upperLid: number[]; // inner corner → outer corner
  lowerLid: number[];
  outer: number;
  inner: number;
  brow: number[];
  cheek: number;
  edge: number;
  mouth: number;
  cheekbone: number;
};

const SIDES: Side[] = [
  {
    upperLid: [133, 173, 157, 158, 159, 160, 161, 246, 33],
    lowerLid: [133, 155, 154, 153, 145, 144, 163, 7, 33],
    outer: 33,
    inner: 133,
    brow: [55, 65, 52, 53, 46],
    cheek: 50,
    edge: 234,
    mouth: 61,
    cheekbone: 117,
  },
  {
    upperLid: [362, 398, 384, 385, 386, 387, 388, 466, 263],
    lowerLid: [362, 382, 381, 380, 374, 373, 390, 249, 263],
    outer: 263,
    inner: 362,
    brow: [285, 295, 282, 283, 276],
    cheek: 280,
    edge: 454,
    mouth: 291,
    cheekbone: 346,
  },
];

/** How far blush moves out towards the ear (fraction of cheek→ear) and up, per face shape. */
const BLUSH_PLACE: Record<FaceShapeKey, { out: number; up: number; tilt: number; rx: number; ry: number }> = {
  oval: { out: 0.18, up: 0.02, tilt: -14, rx: 0.12, ry: 0.07 },
  round: { out: 0.3, up: 0.05, tilt: -28, rx: 0.13, ry: 0.055 },
  square: { out: 0.05, up: 0, tilt: 0, rx: 0.1, ry: 0.08 },
  heart: { out: 0.08, up: -0.02, tilt: -8, rx: 0.11, ry: 0.07 },
  oblong: { out: 0.12, up: 0, tilt: 0, rx: 0.14, ry: 0.055 },
  diamond: { out: 0.04, up: 0, tilt: -10, rx: 0.1, ry: 0.07 },
};

type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const norm = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};

/** Draws shapes on a layer, softens it, and blends it onto the photo. */
function paint(
  ctx: CanvasRenderingContext2D,
  draw: (g: CanvasRenderingContext2D) => void,
  { blur, alpha, blend }: { blur: number; alpha: number; blend: GlobalCompositeOperation },
) {
  const { width: W, height: H } = ctx.canvas;
  // Soften by drawing small and scaling up: works in every browser.
  const k = Math.min(1, Math.max(0.04, 1.6 / Math.max(blur, 0.01)));
  const layer = document.createElement("canvas");
  layer.width = Math.max(1, Math.round(W * k));
  layer.height = Math.max(1, Math.round(H * k));
  const g = layer.getContext("2d")!;
  g.scale(k, k);
  draw(g);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = blend;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(layer, 0, 0, W, H);
  ctx.restore();
}

function polygon(g: CanvasRenderingContext2D, pts: Pt[]) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}

/** Paints the plan onto ctx, which already holds her photo. points are fractions of the photo. */
export function paintLook(ctx: CanvasRenderingContext2D, points: number[], plan: MakeupPlan) {
  const { width: W, height: H } = ctx.canvas;
  const P = (i: number): Pt => [points[i * 2] * W, points[i * 2 + 1] * H];
  const faceW = dist(P(234), P(454));
  // Her contrast sets the strength; her photo's softness sets how soft every edge is.
  const strength = STRENGTH[plan.contrast ?? "medium"];
  const photoBlur = plan.photoBlur ?? 0;
  const put = (draw: (g: CanvasRenderingContext2D) => void, o: { blur: number; alpha: number; blend: GlobalCompositeOperation }) =>
    paint(ctx, draw, { blur: Math.hypot(o.blur, photoBlur), alpha: Math.min(1, o.alpha * strength), blend: o.blend });
  const eyeShape = plan.eyeShape ?? "almond";
  const before = ctx.getImageData(0, 0, W, H);
  const skinLuma = medianLuma(before, [50, 280, 151, 205, 425].map(P));

  for (const s of SIDES) {
    const eyeW = dist(P(s.inner), P(s.outer));
    const axis = norm([P(s.outer)[0] - P(s.inner)[0], P(s.outer)[1] - P(s.inner)[1]]);
    // "Up" is the side of the eye axis where the brow is.
    let up: Pt = [axis[1], -axis[0]];
    const browMid = P(s.brow[2]);
    const eyeMid = lerp(P(s.inner), P(s.outer), 0.5);
    if ((browMid[0] - eyeMid[0]) * up[0] + (browMid[1] - eyeMid[1]) * up[1] < 0) up = [-up[0], -up[1]];
    const lid = s.upperLid.map(P);

    // Contour: a soft shadow from near the ear towards the mouth, under the cheekbone.
    if (plan.contour) {
      const a = P(s.edge);
      const b = P(s.mouth);
      const c = lerp(a, b, 0.3);
      const centre: Pt = [c[0], c[1] + faceW * 0.03];
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
      put(
        (g) => {
          g.fillStyle = plan.contour!;
          g.beginPath();
          g.ellipse(centre[0], centre[1], faceW * 0.13, faceW * 0.028, angle, 0, Math.PI * 2);
          g.fill();
        },
        { blur: faceW * 0.07, alpha: 0.13, blend: "multiply" },
      );
    }

    // Blush, placed for her face shape.
    if (plan.blush) {
      const bp = BLUSH_PLACE[plan.faceShape];
      const c = lerp(P(s.cheek), P(s.edge), bp.out);
      const centre: Pt = [c[0], c[1] - faceW * bp.up];
      const tilt = ((s.edge === 234 ? -bp.tilt : bp.tilt) * Math.PI) / 180;
      const draw = (g: CanvasRenderingContext2D) => {
        g.fillStyle = plan.blush!;
        g.beginPath();
        g.ellipse(centre[0], centre[1], faceW * bp.rx, faceW * bp.ry, tilt, 0, Math.PI * 2);
        g.fill();
      };
      put(draw, { blur: faceW * 0.09, alpha: 0.12, blend: "multiply" });
      put(draw, { blur: faceW * 0.09, alpha: 0.22, blend: "soft-light" });
    }

    // Highlight on top of the cheekbone.
    if (plan.highlight) {
      const c = lerp(P(s.cheekbone), P(s.cheek), 0.35);
      put(
        (g) => {
          g.fillStyle = "#FFF1DC";
          g.beginPath();
          g.ellipse(c[0], c[1], faceW * 0.065, faceW * 0.022, s.edge === 234 ? 0.35 : -0.35, 0, Math.PI * 2);
          g.fill();
        },
        { blur: faceW * 0.035, alpha: 0.22, blend: "soft-light" },
      );
    }

    // Eyelid colour: from the lash line about halfway to the brow.
    if (plan.lid) {
      const h = eyeW * 0.26;
      const top = lid.map(([x, y]) => [x + up[0] * h, y + up[1] * h] as Pt).reverse();
      put(
        (g) => {
          g.fillStyle = plan.lid!;
          polygon(g, [...lid, ...top]);
          g.fill();
        },
        { blur: eyeW * 0.14, alpha: 0.26, blend: "multiply" },
      );
    }

    // Crease: a deeper line of shadow in the socket.
    if (plan.crease) {
      const h = eyeW * 0.3;
      put(
        (g) => {
          g.strokeStyle = plan.crease!;
          g.lineWidth = eyeW * 0.12;
          g.lineCap = "round";
          g.beginPath();
          lid.slice(2).forEach(([x, y], i) => {
            const p: Pt = [x + up[0] * h, y + up[1] * h];
            if (i) g.lineTo(p[0], p[1]);
            else g.moveTo(p[0], p[1]);
          });
          g.stroke();
        },
        { blur: eyeW * 0.12, alpha: 0.24, blend: "multiply" },
      );
    }

    // Liner along the upper lashes, thicker towards the outer corner.
    if (plan.liner && plan.linerStyle !== "none") {
      const base = { wing: 0.055, line: 0.03, smudge: 0.075 }[plan.linerStyle] * eyeW * LINER_WEIGHT[eyeShape];
      const n = lid.length;
      const topEdge = lid.map(([x, y], i) => {
        const t = base * (0.35 + 0.65 * (i / (n - 1)));
        return [x + up[0] * t, y + up[1] * t] as Pt;
      });
      const shape: Pt[] = [...lid, ...topEdge.slice().reverse()];
      if (plan.linerStyle === "wing") {
        const outer = P(s.outer);
        const wing = WING[eyeShape];
        const across = Math.sqrt(1 - wing.lift * wing.lift);
        const dir = norm([axis[0] * across + up[0] * wing.lift, axis[1] * across + up[1] * wing.lift]);
        const tip: Pt = [outer[0] + dir[0] * eyeW * wing.length, outer[1] + dir[1] * eyeW * wing.length];
        // Lid → wing tip → back along the top edge.
        shape.splice(n, 0, tip);
      }
      put(
        (g) => {
          g.fillStyle = plan.liner!;
          polygon(g, shape);
          g.fill();
        },
        plan.linerStyle === "smudge"
          ? { blur: eyeW * 0.05, alpha: 0.7, blend: "multiply" }
          : { blur: eyeW * 0.012, alpha: 0.9, blend: "multiply" },
      );
      // Smudged: a soft touch under the outer third of the lower lashes only.
      if (plan.linerStyle === "smudge") {
        put(
          (g) => {
            g.strokeStyle = plan.liner!;
            g.lineWidth = base * 0.6;
            g.lineCap = "round";
            g.beginPath();
            s.lowerLid.slice(6).map(P).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
            g.stroke();
          },
          { blur: eyeW * 0.05, alpha: 0.35, blend: "multiply" },
        );
      }
    }
  }

  // Lips: the colour inside the lip outline, leaving the mouth opening alone.
  if (plan.lips) {
    // Follow her lip line, or gently over- or under-line it for her lip shape.
    const line = LIP_LINE[plan.lipShape ?? "balanced"];
    const lipH = dist(P(0), P(17));
    const lipOutline = LIPS_OUTER.map((id, i): Pt => {
      const [x, y] = P(id);
      if (id === 61 || id === 291) return [x, y];
      return i < 11 ? [x, y - line.upper * lipH] : [x, y + line.lower * lipH];
    });
    const draw = (g: CanvasRenderingContext2D) => {
      g.fillStyle = plan.lips!;
      polygon(g, lipOutline);
      g.fill();
      g.globalCompositeOperation = "destination-out";
      polygon(g, LIPS_INNER.map(P));
      g.fill();
    };
    const lipW = dist(P(61), P(291));
    put(draw, { blur: lipW * 0.03, alpha: 0.3, blend: "multiply" });
    put(draw, { blur: lipW * 0.03, alpha: 0.4, blend: "color" });
  }

  keepOffSkinless(ctx, before, skinLuma);
}

const luma = (d: Uint8ClampedArray, i: number) => (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;

/** Typical brightness of her skin, from small patches on the cheeks, forehead and chin. */
function medianLuma(img: ImageData, at: Pt[]) {
  const vals: number[] = [];
  const r = Math.max(2, Math.round(img.width * 0.01));
  for (const [cx, cy] of at) {
    for (let y = Math.round(cy) - r; y <= Math.round(cy) + r; y += 2) {
      for (let x = Math.round(cx) - r; x <= Math.round(cx) + r; x += 2) {
        if (x < 0 || y < 0 || x >= img.width || y >= img.height) continue;
        vals.push(luma(img.data, (y * img.width + x) * 4));
      }
    }
  }
  vals.sort((a, b) => a - b);
  return vals.length ? vals[Math.floor(vals.length / 2)] : 0.6;
}

/**
 * Makeup only shows on skin: where the original photo is much darker than her skin
 * (hair falling over the face, lashes, deep shadows) the original pixels come back,
 * with a soft edge so strands don't look cut out.
 */
function keepOffSkinless(ctx: CanvasRenderingContext2D, before: ImageData, skin: number) {
  const { width: W, height: H } = ctx.canvas;
  const after = ctx.getImageData(0, 0, W, H);
  const a = after.data;
  const b = before.data;
  const lo = skin * 0.45;
  const hi = skin * 0.72;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) continue;
    const t = Math.min(1, Math.max(0, (luma(b, i) - lo) / (hi - lo)));
    const m = t * t * (3 - 2 * t);
    if (m >= 1) continue;
    a[i] = b[i] + (a[i] - b[i]) * m;
    a[i + 1] = b[i + 1] + (a[i + 1] - b[i + 1]) * m;
    a[i + 2] = b[i + 2] + (a[i + 2] - b[i + 2]) * m;
  }
  ctx.putImageData(after, 0, 0);
}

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

export const REGION = {
  eyes: [33, 133, 362, 263, 46, 53, 52, 65, 55, 276, 283, 282, 295, 285, 145, 374],
  lips: LIPS_OUTER,
  cheek: [234, 50, 117, 61, 33, 6, 205],
};
