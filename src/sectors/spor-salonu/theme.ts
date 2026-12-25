import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("turuncu", "Turuncu", "#c23400"),
  cardPalette("mavi", "Mavi", "#1c4fa8"),
  cardPalette("yesil", "Yeşil", "#126b41"),
  cardPalette("sari", "Sarı", "#835e00"),
];

export const nameStyle: NameStyle = { stretch: "75%", weight: 800, tracking: "-0.015em", glyph: 0.54 };
