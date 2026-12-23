import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("siyah", "Siyah", "#151515"),
  cardPalette("gece", "Gece mavisi", "#121c33"),
  cardPalette("yesil", "Koyu yeşil", "#13291f"),
  cardPalette("kahve", "Kahve", "#33201a"),
];

export const nameStyle: NameStyle = { stretch: "75%", weight: 700, tracking: "-0.015em", glyph: 0.52 };
