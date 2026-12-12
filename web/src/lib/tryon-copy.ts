// Why each try-on choice suits her: shown on the page and in the PDF.
import type { Contrast, EyeShape, Lips } from "./report-features";

export const EYE_WHY: Record<EyeShape, string> = {
  almond: "Follows your natural almond shape, lifting slightly at the outer corner.",
  round: "Extended and kept low in angle, to lengthen round eyes.",
  hooded: "Kept thin and close to the lashes, with a steeper wing, so it still shows when your eyes are open.",
  monolid: "Drawn thicker so it shows on a smooth lid, and softly smudged upwards.",
  downturned: "Angled upwards at the outer corner to lift your eyes.",
  upturned: "Short and nearly level, to balance your natural lift.",
};
export const LIP_WHY: Record<Lips, string> = {
  full: "Lined just inside your natural edge for a crisp, polished shape.",
  balanced: "Following your natural lip line.",
  thin_upper: "The upper lip line is raised a touch to balance your fuller lower lip.",
  thin: "Gently overlined for a softly fuller look.",
};
export const CONTRAST_WHY: Record<Contrast, string> = {
  low: "Kept soft and sheer to suit your low contrast.",
  medium: "Medium strength, to match your medium contrast.",
  high: "A little stronger, to match your high contrast.",
};
