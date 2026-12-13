// "Your first 10": a short shopping list built from her own palette, so her first buys all work together.
// Two lipsticks, then the clothes that make the outfit formulas work, then one piece of jewellery.

import { metalSwatch } from "./outfit-formulas";
import type { Report } from "./report";
import type { Swatch } from "./report-library";

export type ListItem = { id: string; kind: "Makeup" | "Clothes" | "Jewellery"; item: string; colour: Swatch; why: string };

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255);
};

export function firstTen(report: Report): ListItem[] {
  const group = (g: string) => report.palette.find((p) => p.group === g)?.colours ?? [];
  const neutrals = [...group("Neutrals")].sort((a, b) => lum(b.hex) - lum(a.hex));
  const sig = group("Signature");
  if (neutrals.length < 4 || sig.length < 3) return [];
  const [light, soft, mid, deep] = neutrals;
  const modest = report.life?.style === "modest";
  const metal = report.metals.best[0] ?? "Gold";

  return [
    { id: "lip-day", kind: "Makeup", item: "lipstick for every day", colour: report.tryOn.everyday, why: "The one you'll reach for most." },
    { id: "lip-bold", kind: "Makeup", item: "lipstick for evenings", colour: report.tryOn.statement, why: "Your instant dressed-up look." },
    { id: "top", kind: "Clothes", item: modest ? "long-sleeve blouse" : "blouse", colour: sig[0], why: "Your best colour, right by your face." },
    { id: "knit", kind: "Clothes", item: modest ? "long knit top" : "fine knit", colour: light, why: "Goes under everything else on this list." },
    { id: "trousers", kind: "Clothes", item: "tailored trousers", colour: deep, why: "Work, travel and dinners, all in one." },
    { id: "skirt", kind: "Clothes", item: modest ? "pleated maxi skirt" : "midi skirt", colour: sig[1], why: "Colour below, so a plain top still looks finished." },
    { id: "layer", kind: "Clothes", item: modest ? "long outer" : "blazer or cardigan", colour: soft, why: "Covers more when you need it, and pulls any outfit together." },
    { id: "scarf", kind: "Clothes", item: modest ? "hijab or scarf" : "scarf", colour: sig[2], why: "Adds your colour to any outfit." },
    { id: "shoes", kind: "Clothes", item: "flats or loafers", colour: mid, why: "A neutral that matches every outfit here." },
    { id: "earrings", kind: "Jewellery", item: "earrings", colour: metalSwatch(metal), why: "Your best metal, near your face every day." },
  ];
}
