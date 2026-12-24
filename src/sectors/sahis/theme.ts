import { metalPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  metalPalette("siyah", "Mat siyah", "#17181a", "#b9bdc3"),
  metalPalette("lacivert", "Gece mavisi", "#14203a", "#b6c0d4"),
  metalPalette("cam", "Çam yeşili", "#132b25", "#b3c9bf"),
  metalPalette("beyaz", "Kırık beyaz", "#eeece6", "#5c5a54", "#26272a"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 500, tracking: "-0.03em", glyph: 0.62 };
