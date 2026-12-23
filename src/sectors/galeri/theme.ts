import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("kirmizi", "Kırmızı", "#9a1b1b"),
  cardPalette("lacivert", "Lacivert", "#1a2a4a"),
  cardPalette("yesil", "Yeşil", "#17402f"),
  cardPalette("bakir", "Bakır", "#7a3d17"),
];

export const nameStyle: NameStyle = { stretch: "125%", weight: 600, tracking: "-0.03em", glyph: 0.78 };
