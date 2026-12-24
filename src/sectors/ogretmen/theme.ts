import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("tahta", "Yazı tahtası", "#1d4a47"),
  cardPalette("lacivert", "Lacivert", "#1a3763"),
  cardPalette("bordo", "Bordo", "#6a2230"),
  cardPalette("siyah", "Kara tahta", "#26292b"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 550, tracking: "-0.03em", glyph: 0.63 };
