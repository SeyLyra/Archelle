// The Archelle Report: its shape, and how a report is assembled.
// The photo analysis gives undertone, colour season and face shape (plus what it saw);
// everything else is picked from the written library in report-library.ts.

import { getArchetype } from "./archetypes";
import {
  ESSENCE_RULES,
  FACE_SHAPES,
  HAIRSTYLES,
  INTENSITY_NOTES,
  LOOKS,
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
};

export type MakeupLook = { name: string; occasion: string; time: string; shades: Swatch[]; steps: string[] };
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
  faceShape: { result: string; summary: string; tips: { area: string; tip: string }[] };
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

export const REPORT_CONTENTS = [
  "Your undertone",
  "Your colour season",
  "Your face shape",
  "Your 12-colour palette",
  "3 makeup looks, step by step",
  "3 hairstyles for your face",
  "Your shade list",
];

const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export function buildReport(archetypeSlug: string, analysis: Analysis, isSample = false): Report {
  const archetype = getArchetype(archetypeSlug);
  if (!archetype) throw new Error(`Unknown archetype: ${archetypeSlug}`);
  const undertone = UNDERTONES[analysis.undertone];
  const season = SEASONS[analysis.season];
  const face = FACE_SHAPES[analysis.faceShape];
  const sw = season.swatches;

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

  const looks = LOOKS[archetype.essence].map((t) => ({
    name: t.name,
    occasion: t.occasion,
    time: t.time,
    shades: t.shades.map((k) => sw[k]),
    steps: t.steps.map(fill),
  }));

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
    { category: "Lips: statement", shade: season.shop.lipStatement, finish: finish.lipStatement, tip: tips.lipStatement },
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
    faceShape: { result: face.label, summary: face.summary, tips: face.tips },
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
  },
  true,
);
