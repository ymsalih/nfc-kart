import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("lacivert", "Lacivert", "#14233c"),
  cardPalette("zeytin", "Zeytin", "#3f4b1c"),
  cardPalette("bordo", "Bordo", "#6b1429"),
  cardPalette("antrasit", "Antrasit", "#303236"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 550, tracking: "-0.03em", glyph: 0.62 };
