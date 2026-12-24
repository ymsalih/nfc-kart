import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("mavi", "Mavi", "#17426b"),
  cardPalette("petrol", "Petrol", "#12555c"),
  cardPalette("bordo", "Bordo", "#6a2234"),
  cardPalette("gri", "Koyu gri", "#2f3a45"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 500, tracking: "-0.03em", glyph: 0.62 };
