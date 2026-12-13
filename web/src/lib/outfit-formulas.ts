// Ready-to-wear outfit formulas from her own 12-colour palette, for real days:
// work, working from home, family, travel, hanging out and evenings or weddings.
// The colour rule: her signature shades near her face, neutrals below, deeper neutrals at her feet,
// and her statement shades saved for evening. Every formula also has a "more covered" layer in her
// palette (cardigan, outer, vest, scarf or hijab), so it works for modest dressing, cold offices
// and cultural events without losing her colours. If she chose modest style, the layer is built in.

import type { Report } from "./report";
import type { Swatch } from "./report-library";

export type Piece = { item: string; colour: Swatch };
export type Formula = { occasion: string; name: string; pieces: Piece[]; layer: Piece; note: string };

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255);
};

const METAL_HEX: [RegExp, string][] = [
  [/rose gold/i, "#B76E79"],
  [/champagne/i, "#D8C08E"],
  [/white gold|platinum/i, "#DCDCD8"],
  [/silver|pewter/i, "#B9BBBE"],
  [/copper/i, "#B0663B"],
  [/bronze|brass|antique/i, "#9C7A3C"],
  [/gold/i, "#C9A45C"],
];
export const metalSwatch = (name: string): Swatch => ({ name, hex: METAL_HEX.find(([r]) => r.test(name))?.[1] ?? "#B8976A" });

export function outfitFormulas(report: Report): Formula[] {
  const group = (g: string) => report.palette.find((p) => p.group === g)?.colours ?? [];
  const neutrals = [...group("Neutrals")].sort((a, b) => lum(b.hex) - lum(a.hex)); // lightest first
  const sig = group("Signature");
  const stat = group("Statement");
  if (neutrals.length < 4 || sig.length < 4 || stat.length < 1) return [];
  const [light, soft, mid, deep] = neutrals;
  const metal = report.metals.best[0] ?? "Gold";
  const metalLower = metal.toLowerCase();
  const modest = report.life?.style === "modest";
  const hot = report.life?.climate === "tropical";
  const linen = (s: string) => (hot ? `linen ${s}` : s);
  // Modest: longer cuts, and the scarf or hijab in a signature colour sits right where colour helps her face most.
  const cut = (short: string, covered: string) => (modest ? covered : short);
  const scarf = (c: Swatch): Piece[] => (modest ? [{ item: "hijab or scarf", colour: c }] : []);

  return [
    {
      occasion: "Work and meetings",
      name: "The polished meeting",
      pieces: [
        ...scarf(sig[1]),
        { item: cut("blouse", "long-sleeve blouse"), colour: sig[0] },
        { item: cut("tailored trousers", "wide tailored trousers"), colour: deep },
        { item: "loafers", colour: mid },
        { item: "structured bag", colour: deep },
      ],
      layer: { item: "long blazer", colour: mid },
      note: `Colour near your face, a deep neutral below. Small ${metalLower} earrings finish it.`,
    },
    {
      occasion: "Working from home",
      name: "Camera-ready, comfy below",
      pieces: [
        ...scarf(sig[0]),
        { item: cut("soft knit top", "long soft knit top"), colour: sig[1] },
        { item: linen("easy trousers"), colour: soft },
        { item: "slippers or flats", colour: light },
      ],
      layer: { item: "cardigan", colour: light },
      note: "The camera only sees your top half, so that's where your best colour goes.",
    },
    {
      occasion: "Family gatherings",
      name: "Warm and put together",
      pieces: [
        ...scarf(sig[2]),
        { item: cut("blouse", "long tunic"), colour: light },
        { item: cut("midi skirt", "pleated maxi skirt"), colour: sig[3] },
        { item: "flats", colour: mid },
        { item: "small bag", colour: metalSwatch(metal) },
      ],
      layer: { item: "long outer", colour: soft },
      note: "Soft enough for a long lunch, polished enough for the photos.",
    },
    {
      occasion: "Travel day",
      name: "Easy and bright",
      pieces: [
        ...scarf(sig[3]),
        { item: cut(linen("tee"), linen("long tunic")), colour: sig[2] },
        { item: linen("wide-leg trousers"), colour: soft },
        { item: "trainers", colour: light },
        { item: "crossbody bag", colour: mid },
      ],
      layer: { item: "light vest or overshirt", colour: mid },
      note: "One signature shade on top and neutrals that hide a long day. Everything mixes, so you pack less.",
    },
    {
      occasion: "Casual hangouts",
      name: "Tonal and soft",
      pieces: [
        ...scarf(sig[1]),
        { item: cut(linen("relaxed knit"), linen("long relaxed knit")), colour: light },
        { item: cut(linen("straight trousers"), linen("maxi skirt")), colour: soft },
        { item: "flats", colour: mid },
        { item: "bag", colour: deep },
      ],
      layer: { item: "scarf", colour: sig[0] },
      note: "Light at the top, deeper at your feet: neutrals from your palette with one quiet line of colour.",
    },
    {
      occasion: "Evenings and weddings",
      name: "The entrance",
      pieces: [
        ...scarf(sig[3]),
        { item: cut("dress", "long-sleeve maxi dress"), colour: stat[0] },
        { item: "heels", colour: deep },
        { item: "clutch", colour: metalSwatch(metal) },
      ],
      layer: { item: "long outer or shawl", colour: deep },
      note: `Your statement shade, worn as one piece. Let ${metalLower} jewellery do the rest.`,
    },
  ];
}
