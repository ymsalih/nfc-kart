import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("mavi", "Mavi", "#1d4ed8"),
  cardPalette("yesil", "Yeşil", "#0f6848"),
  cardPalette("kiremit", "Kiremit", "#a63c12"),
  cardPalette("grafit", "Grafit", "#3b4558"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 650, tracking: "-0.03em", glyph: 0.64 };
