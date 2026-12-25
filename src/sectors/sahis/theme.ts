import { metalPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  metalPalette("siyah", "Mat siyah", "#17181a", "#c3c7cd"),
  metalPalette("lacivert", "Gece mavisi", "#10295f", "#c2cfe8"),
  metalPalette("cam", "Çam yeşili", "#0d4231", "#dcc48e"),
  metalPalette("beyaz", "Kırık beyaz", "#f0ede5", "#725828", "#26272a"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 500, tracking: "-0.03em", glyph: 0.62 };
