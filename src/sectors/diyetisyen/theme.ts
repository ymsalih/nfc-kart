import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("yesil", "Yeşil", "#44633a"),
  cardPalette("hardal", "Hardal", "#6b5210"),
  cardPalette("kayisi", "Kayısı", "#93391a"),
  cardPalette("bogurtlen", "Böğürtlen", "#74295c"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 550, tracking: "-0.03em", glyph: 0.63 };
