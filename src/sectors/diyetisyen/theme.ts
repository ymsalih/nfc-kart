import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("yesil", "Yeşil", "#44633a"),
  cardPalette("zeytin", "Zeytin", "#5b5f22"),
  cardPalette("kayisi", "Kayısı", "#98491f"),
  cardPalette("bogurtlen", "Böğürtlen", "#6b2d50"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 550, tracking: "-0.03em", glyph: 0.63 };
