// The liner and lip a look uses by default, adapted to her features.
import type { LinerStyle } from "./makeup-render";
import type { EyeShape } from "./report-features";
import type { MakeupLook, Report } from "./report";

/** The look's liner, adapted to her eye shape (a smooth monolid shows a soft smudge best). */
export const defaultLiner = (l: MakeupLook, eye?: EyeShape): LinerStyle =>
  !l.chart.liner ? "none" : l.chart.wing ? "wing" : eye === "monolid" ? "smudge" : "line";

/** Which of her two try-on lip shades a look uses. */
export const defaultLip = (report: Report, l: MakeupLook): "everyday" | "statement" =>
  l.chart.lips === report.tryOn.statement.hex ? "statement" : "everyday";
