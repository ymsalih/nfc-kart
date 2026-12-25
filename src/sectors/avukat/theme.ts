import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("bordo", "Bordo", "#5b1a28"),
  cardPalette("lacivert", "Lacivert", "#153672"),
  cardPalette("yesil", "Koyu yeşil", "#0f4431"),
  cardPalette("siyah", "Siyah", "#1c1c1c"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 400, tracking: "-0.02em", glyph: 0.6 };
