import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("mavi", "Mavi", "#17426b"),
  cardPalette("yesil", "Yeşil", "#05664c"),
  cardPalette("bordo", "Bordo", "#8a1d3b"),
  cardPalette("gri", "Koyu gri", "#535558"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 500, tracking: "-0.03em", glyph: 0.62 };
