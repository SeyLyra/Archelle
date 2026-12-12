// The Archelle Report: its shape, and how a report is assembled.
// The photo analysis gives undertone, colour season and face shape (plus what it saw);
// everything else is picked from the written library in report-library.ts.

import { getArchetype } from "./archetypes";
import { BROW_FOR_FACE, BROWS, CONTRAST, EYE_SHAPES, LIPS, type Features } from "./report-features";
import {
  ESSENCE_RULES,
  FACE_SHAPES,
  HAIRSTYLES,
  INTENSITY_NOTES,
  LOOKS,
  NOT_RED_LIP,
  SEASONS,
  UNDERTONES,
  type FaceShapeKey,
  type SeasonKey,
  type Swatch,
  type UndertoneKey,
} from "./report-library";

export type { Swatch } from "./report-library";

export type Analysis = {
  undertone: UndertoneKey;
  season: SeasonKey;
  faceShape: FaceShapeKey;
  /** Short notes in second person about what the analysis saw, e.g. "Gold jewellery brightens your face". */
  signs: string[];
  /** Eyes, lips, brows and contrast. Missing on reports made before this was added. */
  features?: Features;
  /** She said in the quiz that a bold red lipstick is too much on her: her bold lip is a non-red shade. */
  noRed?: boolean;
};

/** Where colour goes on the face chart of a look. */
export type FaceChartPlan = {
  blush?: string;
  contour?: string;
  highlight: boolean;
  lid?: string;
  crease?: string;
  liner?: string;
  wing: boolean;
  tightline?: string;
  nose?: string;
  lips: string;
};

export type MakeupLook = {
  name: string;
  occasion: string;
  time: string;
  shades: Swatch[];
  steps: string[];
  chart: FaceChartPlan;
};

export type FeatureReading = { label: string; result: string; summary: string; tips: string[] };
export type Hairstyle = { name: string; why: string; askYourStylist: string };
export type ShadeRow = { category: string; shade: string; finish: string; tip: string };

export type Report = {
  isSample: boolean;
  archetypeSlug: string;
  undertone: { result: string; summary: string; signs: string[]; meaning: string[] };
  season: {
    result: string;
    summary: string;
    traits: { label: string; value: string }[];
    bestWhite: string;
    avoid: string;
  };
  faceShape: { key: FaceShapeKey; result: string; summary: string; tips: { area: string; tip: string }[] };
  /** A personal note from the analysis, shown on the cover. */
  note?: string;
  features?: {
    eyeColour: string;
    hairColour: string;
    readings: FeatureReading[];
    keys: Pick<Features, "eyeShape" | "lips" | "contrast">;
  };
  drape: { best: Swatch[]; avoid: Swatch[] };
  /** Shades the try-on paints with. */
  tryOn: { everyday: Swatch; statement: Swatch; liner: Swatch };
  palette: { group: string; colours: Swatch[] }[];
  avoidColours: Swatch[];
  metals: { best: string[]; note: string };
  looksIntro: string;
  looks: MakeupLook[];
  hairstyles: Hairstyle[];
  hairNote: string;
  hairColour: { best: Swatch[]; avoid: string };
  shades: ShadeRow[];
  rules: { title: string; body: string }[];
};

const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export function buildReport(archetypeSlug: string, analysis: Analysis, isSample = false): Report {
  const archetype = getArchetype(archetypeSlug);
  if (!archetype) throw new Error(`Unknown archetype: ${archetypeSlug}`);
  const undertone = UNDERTONES[analysis.undertone];
  const season = SEASONS[analysis.season];
  const face = FACE_SHAPES[analysis.faceShape];
  // Her bold lip: the season's own, unless she said red is too much on her.
  const notRed = analysis.noRed ? NOT_RED_LIP[analysis.season] : undefined;
  const sw = notRed ? { ...season.swatches, bold: notRed.bold } : season.swatches;

  const fill = (step: string) =>
    step
      .replaceAll("{blush}", lower(sw.blush.name))
      .replaceAll("{bronze}", lower(sw.bronze.name))
      .replaceAll("{shimmer}", lower(sw.shimmer.name))
      .replaceAll("{liner}", lower(sw.liner.name))
      .replaceAll("{nude}", lower(sw.nude.name))
      .replaceAll("{bold}", lower(sw.bold.name))
      // Capitalise a step that now starts with a shade name.
      .replace(/^./, (c) => c.toUpperCase());

  const looks: MakeupLook[] = [];
  for (const t of LOOKS[archetype.essence]) {
    const all = t.steps.join(" ");
    const uses = (k: string) => all.includes(`{${k}}`) || (t.shades as string[]).includes(k);
    const chart: FaceChartPlan = {
      blush: uses("blush") ? sw.blush.hex : undefined,
      contour: /\{bronze\}[^.]*(cheek|contour|sculpt)|(cheek|contour|sculpt)[^.]*\{bronze\}/i.test(all) ? sw.bronze.hex : undefined,
      highlight: /highlight/i.test(all),
      lid: uses("shimmer") ? sw.shimmer.hex : undefined,
      crease: /\{bronze\}[^.]*crease|crease[^.]*\{bronze\}/i.test(all) ? sw.bronze.hex : undefined,
      liner: uses("liner") ? sw.liner.hex : undefined,
      wing: /wing|flick/i.test(all),
      lips: uses("bold") ? sw.bold.hex : sw.nude.hex,
    };
    // "Start from your Satin romance base": carry over that look's cheeks and eyes.
    const base = looks.find((l) => all.includes(l.name));
    if (base) {
      chart.blush ??= base.chart.blush;
      chart.contour ??= base.chart.contour;
      chart.lid ??= base.chart.lid;
    }
    // The makeover photo always does brows, lashes, a liner and (from look 2)
    // a soft nose contour, so the written steps teach all of it too.
    const extra: string[] = [];
    if (!base && !/brow/i.test(all)) extra.push("Brush your brows up and fill any gaps with light strokes, keeping your own shape.");
    if (!chart.liner) {
      extra.push("Press a fine line of {liner} into the roots of your upper lashes (a tightline). It makes your lashes look fuller without looking like liner.");
      chart.tightline = sw.liner.hex;
    }
    if (!/mascara|lash/i.test(all)) extra.push("Finish with one coat of mascara, wiggled in at the roots.");
    if (looks.length >= 1 && !/nose/i.test(all)) {
      extra.push("Shade softly down both sides of your nose with {bronze}, then touch highlight down the bridge and on the tip.");
      chart.nose = sw.bronze.hex;
    }
    const steps = [...t.steps];
    const lipAt = steps.findIndex((s) => /\{nude\}|\{bold\}|\blips?\b/i.test(s));
    steps.splice(lipAt < 0 ? steps.length : lipAt, 0, ...extra);
    // The colour dots show every shade the look uses.
    const used = [chart.blush, chart.contour, chart.nose, chart.lid, chart.crease, chart.liner, chart.tightline, chart.lips];
    const shades = [...new Map(
      [...(Object.keys(sw) as (keyof typeof sw)[]).filter((k) => used.includes(sw[k].hex)).map((k) => sw[k]), ...t.shades.map((k) => sw[k])]
        .map((x) => [x.hex, x]),
    ).values()];
    looks.push({
      name: t.name,
      occasion: t.occasion,
      time: t.time,
      shades,
      steps: steps.map(fill),
      chart,
    });
  }

  const f = analysis.features;
  const features = f && {
    eyeColour: f.eyeColour,
    hairColour: f.hairColour,
    keys: { eyeShape: f.eyeShape, lips: f.lips, contrast: f.contrast },
    readings: [
      { label: "Eyes", result: EYE_SHAPES[f.eyeShape].label, summary: EYE_SHAPES[f.eyeShape].summary, tips: EYE_SHAPES[f.eyeShape].tips },
      { label: "Lips", result: LIPS[f.lips].label, summary: LIPS[f.lips].summary, tips: LIPS[f.lips].tips },
      { label: "Brows", result: BROWS[f.brows].label, summary: BROWS[f.brows].summary, tips: [BROW_FOR_FACE[analysis.faceShape][f.brows], BROWS[f.brows].tips[1]] },
      { label: "Contrast", result: CONTRAST[f.contrast].label, summary: CONTRAST[f.contrast].summary, tips: CONTRAST[f.contrast].tips },
    ],
  };

  const finish = {
    bronzer: "Matte or cream",
    blush: "Cream or soft powder",
    highlighter: "Soft glow",
    eyeshadow: "One shimmer, one matte",
    liner: "Pencil",
    brows: "Pencil or tinted gel",
    lipEveryday: "Gloss or satin",
    lipStatement: "Satin or matte",
  };
  const tips = {
    foundation: "Test on your jawline in daylight before you buy.",
    bronzer: "Blend until you can't see where it starts.",
    blush: "Place it as your face-shape section shows.",
    highlighter: "A little goes a long way: high points only.",
    eyeshadow: "These two cover all three of your looks.",
    liner: "Keep it close to the lashes for everyday.",
    brows: "One shade lighter than your hair looks most natural.",
    lipEveryday: "Your easy, every-day lip.",
    lipStatement: "Your statement lip for big moments.",
  };

  const shades: ShadeRow[] = [
    { category: "Foundation", shade: undertone.foundation, finish: "Satin", tip: tips.foundation },
    { category: "Bronzer", shade: season.shop.bronzer, finish: finish.bronzer, tip: tips.bronzer },
    { category: "Blush", shade: season.shop.blush, finish: finish.blush, tip: tips.blush },
    { category: "Highlighter", shade: season.shop.highlighter, finish: finish.highlighter, tip: tips.highlighter },
    { category: "Eyeshadow", shade: season.shop.eyeshadow, finish: finish.eyeshadow, tip: tips.eyeshadow },
    { category: "Eyeliner", shade: season.shop.liner, finish: finish.liner, tip: tips.liner },
    { category: "Brows", shade: season.shop.brows, finish: finish.brows, tip: tips.brows },
    { category: "Lips: everyday", shade: season.shop.lipEveryday, finish: finish.lipEveryday, tip: tips.lipEveryday },
    { category: "Lips: statement", shade: notRed?.shop ?? season.shop.lipStatement, finish: finish.lipStatement, tip: tips.lipStatement },
  ];

  return {
    isSample,
    archetypeSlug,
    undertone: {
      result: undertone.label,
      summary: undertone.summary,
      signs: analysis.signs.slice(0, 3),
      meaning: undertone.meaning,
    },
    season: {
      result: season.name,
      summary: season.summary,
      traits: [
        { label: "Temperature", value: season.traits.temperature },
        { label: "Depth", value: season.traits.depth },
        { label: "Clarity", value: season.traits.clarity },
      ],
      bestWhite: season.bestWhite,
      avoid: season.avoid,
    },
    faceShape: {
      key: analysis.faceShape,
      result: face.label,
      summary: face.summary,
      tips: f ? face.tips.map((t) => (t.area === "Brows" ? { ...t, tip: BROW_FOR_FACE[analysis.faceShape][f.brows] } : t)) : face.tips,
    },
    note: f?.note,
    features,
    tryOn: { everyday: sw.nude, statement: sw.bold, liner: sw.liner },
    drape: {
      best: [season.palette.signature[0], season.palette.signature[1], season.palette.statement[0], season.palette.neutrals[1]],
      avoid: season.avoidColours,
    },
    palette: [
      { group: "Neutrals", colours: season.palette.neutrals },
      { group: "Signature", colours: season.palette.signature },
      { group: "Statement", colours: season.palette.statement },
    ],
    avoidColours: season.avoidColours,
    metals: season.metals,
    looksIntro: INTENSITY_NOTES[archetype.intensity].note,
    looks,
    hairstyles: HAIRSTYLES[archetypeSlug] ?? [],
    hairNote: `For your ${face.label.toLowerCase()} face: ${face.hair}`,
    hairColour: season.hair,
    shades,
    rules: [
      undertone.rule,
      ESSENCE_RULES[archetype.essence],
      INTENSITY_NOTES[archetype.intensity].rule,
      face.rule,
      { title: `Your white: ${lower(season.bestWhite)}`, body: `Near your face, ${lower(season.bestWhite)} is the white that flatters you most. Keep ${lower(season.avoid)} away from your face.` },
    ],
  };
}

/** The sample everyone can see: an illustrative Golden Hour result, built exactly like a real report. */
export const SAMPLE_REPORT: Report = buildReport(
  "golden-hour",
  {
    undertone: "warm",
    season: "warm-autumn",
    faceShape: "heart",
    signs: [
      "In daylight, your skin reads golden or peachy rather than pink",
      "You said gold jewellery brightens your face more than silver",
      "You said you tan easily and rarely burn",
    ],
    features: {
      eyeShape: "almond",
      eyeColour: "warm hazel",
      lips: "balanced",
      brows: "soft_arch",
      contrast: "medium",
      hairColour: "golden brown",
      note: "Your warm hazel eyes pick up the gold in your skin and hair, so bronze and copper shadows make them glow. Keep your cheeks peachy and your lips soft, and let your eyes lead.",
    },
  },
  true,
);

/** Where each colour of a face chart goes, for the legend beside it. */
export function chartLegend(c: FaceChartPlan): [string, string][] {
  const rows: [string, string | undefined][] = [
    ["Cheeks: blush", c.blush],
    ["Under the cheekbones: contour", c.contour],
    ["Tops of the cheekbones: highlight", c.highlight ? "#F1DEC0" : undefined],
    ["Eyelids", c.lid],
    ["Crease", c.crease],
    ["Nose: contour, then highlight", c.nose],
    [c.wing ? "Liner with a wing" : "Liner along the lashes", c.liner],
    ["Tightline at the lash roots", c.tightline],
    ["Lips", c.lips],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}
