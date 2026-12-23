import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("lacivert", "Lacivert", "#14233c"),
  cardPalette("zeytin", "Zeytin", "#2c3a2b"),
  cardPalette("bordo", "Bordo", "#451521"),
  cardPalette("antrasit", "Antrasit", "#24272c"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 550, tracking: "-0.03em", glyph: 0.62 };
