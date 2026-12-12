import type { CSSProperties } from "react";

/** A swatch's fill; very light shades get a soft shadow so they read as a colour, not an empty box. */
export function swatchStyle(hex: string): CSSProperties {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.82
    ? { backgroundColor: hex, boxShadow: "inset 0 0 0 1px rgba(58,42,34,0.14), 0 1px 4px rgba(58,42,34,0.18)" }
    : { backgroundColor: hex };
}
