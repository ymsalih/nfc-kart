import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("yesil", "Yeşil", "#1d5c41"),
  cardPalette("lacivert", "Lacivert", "#234a86"),
  cardPalette("kiremit", "Kiremit", "#8f3b1e"),
  cardPalette("antrasit", "Antrasit", "#30363e"),
];

export const nameStyle: NameStyle = { stretch: "112%", weight: 500, tracking: "-0.03em", glyph: 0.7 };
