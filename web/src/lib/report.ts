// The Archelle Report: its shape, and how a report is assembled.
// The photo analysis gives undertone, colour season and face shape (plus what it saw);
// everything else is picked from the written library in report-library.ts.

import { getArchetype } from "./archetypes";
import { CONTRAST_MAKEUP, type ContrastMakeup } from "./contrast-makeup";
import { NUANCE } from "./colour-advice";
import { productsFor, type AffiliateProduct, type Links, type ShopKey } from "./affiliate";
import { CLIMATE_TIP, HEIGHT_TIP, STYLE_TIP, TEXTURE_NOTE, darkBaseAdvice, hairChange } from "./life-advice";
import {
  BROW_FOR_FACE,
  BROWS,
  CAUTION_NOTE,
  CHEEKBONES,
  CONTRAST,
  EYE_SHAPES,
  HAIR_LENGTH_LABEL,
  JAWLINE,
  LIPS,
  NOSE,
  PROPORTIONS,
  SKIN_DEPTH_LABEL,
  SPACING,
  STANDOUT_LABEL,
  type Features,
  type Standout,
} from "./report-features";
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
  /** Small things the photo check noticed (headphones, hair over the face…); the report mentions them. */
  cautions?: string[];
  /** Her answers about her life: they shape the outfit and hair advice. */
  life?: Life;
};

export type Life = {
  climate?: "tropical" | "four_seasons" | "dry";
  style?: "casual" | "work" | "modest" | "mixed";
  height?: "petite" | "average" | "tall";
  hairTexture?: "straight" | "wavy" | "curly" | "coily";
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
  /** Under-eye extras that suit her, from look 2 on. */
  underEye?: { aegyoSal: boolean; lowerLiner: boolean; lowerLashes: boolean };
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

/** area: which part of her face the reading is about, for its close-up from her photo. */
export type FeatureReading = { label: string; result: string; summary: string; tips: string[]; area?: FaceArea };
export type FaceArea = "eyes" | "lips" | "brows" | "cheeks" | "jaw" | "nose" | "face" | "both-eyes" | "skin";
export type Hairstyle = {
  name: string;
  why: string;
  askYourStylist: string;
  /** Just styling, a haircut, or more length than she has now. */
  change?: { kind: "styling" | "cut" | "length"; text: string };
};
export type ShadeRow = {
  category: string;
  shade: string;
  finish: string;
  tip: string;
  /** The exact colours from her looks, shown as swatches with their hex codes. */
  swatches?: Swatch[];
  /** Shop links by budget, once affiliate links are set up (see affiliate.ts). */
  products?: AffiliateProduct[];
};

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
  /** What the photo check noticed, in one sentence, so she knows how far to trust the read. */
  photoNote?: string;
  /** She wore headphones, a hat or a hair accessory in her photo: the makeovers are asked to take it off. */
  accessories?: boolean;
  features?: {
    eyeColour: string;
    hairColour: string;
    /** More of what the photo showed: skin depth, hair length and texture. */
    details: { label: string; value: string }[];
    readings: FeatureReading[];
    /** The one or two features that stand out most, to open the section. */
    standouts?: { key: Standout; label: string }[];
    keys: Pick<Features, "eyeShape" | "lips" | "contrast">;
  };
  drape: { best: Swatch[]; avoid: Swatch[] };
  /** Shades the try-on paints with. */
  tryOn: { everyday: Swatch; statement: Swatch; liner: Swatch };
  palette: { group: string; colours: Swatch[] }[];
  avoidColours: Swatch[];
  /** "This, not that": the shade she should pick over a near neighbour, and why. */
  nuance: { pick: Swatch; over: string; why: string }[];
  /** How to wear clothes she already owns in colours outside her palette. */
  ownedTips: string[];
  metals: { best: string[]; note: string };
  looksIntro: string;
  /** Her contrast and how it sets her makeup. Missing on reports made before features were read. */
  contrast?: ContrastMakeup & { label: string; summary: string };
  looks: MakeupLook[];
  hairstyles: Hairstyle[];
  hairNote: string;
  /** How to wear the styles with her own hair texture. */
  textureNote?: string;
  /** Extra colour advice when her natural base is dark. */
  hairColour: { best: Swatch[]; avoid: string; advice?: string[] };
  /** Outfit advice for her climate, days and height (from her optional answers). */
  lifeTips?: { label: string; tip: string }[];
  /** Her own answers, for the outfit photo. */
  life?: Life;
  shades: ShadeRow[];
  rules: { title: string; body: string }[];
};

function lifeTips(life?: Life) {
  if (!life) return undefined;
  const tips = [
    life.climate && { label: "Your climate", tip: CLIMATE_TIP[life.climate] },
    life.style && { label: "Your days", tip: STYLE_TIP[life.style] },
    life.height && { label: "Your height", tip: HEIGHT_TIP[life.height] },
  ].filter((t): t is { label: string; tip: string } => Boolean(t));
  return tips.length ? tips : undefined;
}

const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export function buildReport(archetypeSlug: string, analysis: Analysis, isSample = false, links: Links = {}): Report {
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
    // One step per look, tuned to how strong her makeup should be (her contrast).
    const contrastKey = analysis.features?.contrast;
    if (contrastKey) extra.push(CONTRAST_MAKEUP[contrastKey].steps[Math.min(looks.length, 2)]);
    if (looks.length >= 1 && !/nose/i.test(all)) {
      extra.push("Shade softly down both sides of your nose with {bronze}, then touch highlight down the bridge and on the tip.");
      chart.nose = sw.bronze.hex;
    }
    // Under-eye extras: only the ones that suit her eyes, and only once the looks step up from everyday.
    const ue = analysis.features?.underEye;
    const i = looks.length;
    if (ue && i >= 1) {
      const pick = { aegyoSal: ue.aegyoSal, lowerLiner: ue.lowerLiner && i >= 2, lowerLashes: ue.lowerLashes };
      if (pick.aegyoSal)
        extra.push("Pat a light, soft shimmer just under your lower lashes, then shade a faint line in {bronze} below it, for a gentle under-eye lift (aegyo sal).");
      if (pick.lowerLiner) extra.push("Smudge a little {liner} under the outer third of your lower lashes.");
      if (pick.lowerLashes) extra.push("Add one light coat of mascara to your lower lashes.");
      if (pick.aegyoSal || pick.lowerLiner || pick.lowerLashes) chart.underEye = pick;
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
  const hairTexture = analysis.life?.hairTexture ?? f?.hairTexture;
  const noticed = (analysis.cautions ?? []).map((c) => CAUTION_NOTE[c]).filter(Boolean);
  const photoNote = noticed.length
    ? `In your photo, ${noticed.join(", ").replace(/, ([^,]*)$/, noticed.length > 1 ? ", and $1" : ", $1")}. Your read allows for it, but a new photo in daylight, with a bare neck and hair back, would make it even surer.`
    : undefined;
  const features = f && {
    eyeColour: f.eyeColour,
    hairColour: f.hairColour,
    keys: { eyeShape: f.eyeShape, lips: f.lips, contrast: f.contrast },
    readings: [
      { area: "eyes", label: "Eyes", result: EYE_SHAPES[f.eyeShape].label, summary: EYE_SHAPES[f.eyeShape].summary, tips: EYE_SHAPES[f.eyeShape].tips },
      ...(f.eyeSpacing ? [{ area: "both-eyes" as const, label: "Eye spacing", result: SPACING[f.eyeSpacing].label, summary: SPACING[f.eyeSpacing].summary, tips: SPACING[f.eyeSpacing].tips }] : []),
      { area: "brows", label: "Brows", result: BROWS[f.brows].label, summary: BROWS[f.brows].summary, tips: [BROW_FOR_FACE[analysis.faceShape][f.brows], BROWS[f.brows].tips[1]] },
      ...(f.cheekbones ? [{ area: "cheeks" as const, label: "Cheekbones", result: CHEEKBONES[f.cheekbones].label, summary: CHEEKBONES[f.cheekbones].summary, tips: CHEEKBONES[f.cheekbones].tips }] : []),
      ...(f.nose ? [{ area: "nose" as const, label: "Nose", result: NOSE[f.nose].label, summary: NOSE[f.nose].summary, tips: NOSE[f.nose].tips }] : []),
      { area: "lips", label: "Lips", result: LIPS[f.lips].label, summary: LIPS[f.lips].summary, tips: LIPS[f.lips].tips },
      ...(f.jawline ? [{ area: "jaw" as const, label: "Jawline", result: JAWLINE[f.jawline].label, summary: JAWLINE[f.jawline].summary, tips: JAWLINE[f.jawline].tips }] : []),
      ...(f.proportions ? [{ area: "face" as const, label: "Face proportions", result: PROPORTIONS[f.proportions].label, summary: PROPORTIONS[f.proportions].summary, tips: PROPORTIONS[f.proportions].tips }] : []),
      { area: "skin", label: "Contrast", result: CONTRAST[f.contrast].label, summary: CONTRAST[f.contrast].summary, tips: CONTRAST[f.contrast].tips },
    ] satisfies FeatureReading[],
    standouts: f.standouts?.length ? f.standouts.map((key) => ({ key, label: STANDOUT_LABEL[key] })) : undefined,
    details: [
      ...(f.skinDepth ? [{ label: "Skin depth", value: SKIN_DEPTH_LABEL[f.skinDepth] }] : []),
      ...(f.hairLength || hairTexture
        ? [{ label: "Hair", value: [f.hairLength && HAIR_LENGTH_LABEL[f.hairLength], hairTexture].filter(Boolean).join(", ").replace(/^./, (c) => c.toUpperCase()) }]
        : []),
    ],
  };

  const row = (key: ShopKey, category: string, shade: string, fin: string, tip: string, swatches?: Swatch[]): ShadeRow => {
    const products = productsFor(key, analysis.season, links);
    return { category, shade, finish: fin, tip, swatches, ...(products.length ? { products } : {}) };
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
    row("foundation", "Foundation", f?.skinDepth ? `${SKIN_DEPTH_LABEL[f.skinDepth]} shades. ${undertone.foundation}` : undertone.foundation, "Satin", tips.foundation),
    row("bronzer", "Bronzer", season.shop.bronzer, finish.bronzer, tips.bronzer, [sw.bronze]),
    row("blush", "Blush", season.shop.blush, finish.blush, tips.blush, [sw.blush]),
    row("highlighter", "Highlighter", season.shop.highlighter, finish.highlighter, tips.highlighter),
    row("eyeshadow", "Eyeshadow", season.shop.eyeshadow, finish.eyeshadow, tips.eyeshadow, [sw.shimmer, sw.bronze]),
    row("liner", "Eyeliner", season.shop.liner, finish.liner, tips.liner, [sw.liner]),
    row("brows", "Brows", season.shop.brows, finish.brows, tips.brows),
    row("lipEveryday", "Lips: everyday", season.shop.lipEveryday, finish.lipEveryday, tips.lipEveryday, [sw.nude]),
    row("lipStatement", "Lips: statement", notRed?.shop ?? season.shop.lipStatement, finish.lipStatement, tips.lipStatement, [sw.bold]),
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
    photoNote,
    accessories: (analysis.cautions ?? []).includes("accessories") || undefined,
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
    contrast: f ? { ...CONTRAST_MAKEUP[f.contrast], label: CONTRAST[f.contrast].label, summary: CONTRAST[f.contrast].summary } : undefined,
    looks,
    hairstyles: (HAIRSTYLES[archetypeSlug] ?? []).map((h) => ({ ...h, change: f ? hairChange(h.name, h.askYourStylist, f.hairLength) : undefined })),
    hairNote: `For your ${face.label.toLowerCase()} face: ${face.hair}`,
    textureNote: hairTexture && TEXTURE_NOTE[hairTexture],
    hairColour: { ...season.hair, advice: f ? darkBaseAdvice(f.hairColour, analysis.undertone === "warm" || analysis.undertone === "olive" || /spring|autumn/.test(analysis.season)) : undefined },
    lifeTips: lifeTips(analysis.life),
    nuance: NUANCE[analysis.season].map((n) => ({
      pick: [...season.palette.neutrals, ...season.palette.signature, ...season.palette.statement, ...Object.values(sw)].find((x) => x.name === n.pick)!,
      over: n.over,
      why: n.why,
    })),
    ownedTips: [
      `Wear it below the waist (trousers, a skirt, shoes), where it's far from your face.`,
      `Put ${lower(season.bestWhite)} or one of your neutrals (${season.palette.neutrals.filter((c) => !season.bestWhite.toLowerCase().includes(c.name.toLowerCase())).slice(0, 2).map((c) => lower(c.name)).join(" or ")}) between it and your face: a collar, a scarf or a layer underneath.`,
      `Add ${lower(season.metals.best[0])} jewellery close to your face.`,
      `Wear your own lip colour, ${lower(sw.nude.name)} or ${lower(sw.bold.name)}, so your face keeps its colour.`,
    ],
    life: analysis.life,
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
      cheekbones: "high",
      jawline: "tapered",
      nose: "soft",
      standouts: ["eyes", "cheekbones"],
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
    ["Under the eyes: soft shimmer (aegyo sal)", c.underEye?.aegyoSal ? "#EAD6C4" : undefined],
    ["Lips", c.lips],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}
