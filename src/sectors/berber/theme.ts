import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("siyah", "Siyah", "#151515"),
  cardPalette("gece", "Gece mavisi", "#12306b"),
  cardPalette("yesil", "Koyu yeşil", "#0f422d"),
  cardPalette("kahve", "Kahve", "#5a2e15"),
];

export const nameStyle: NameStyle = { stretch: "75%", weight: 700, tracking: "-0.015em", glyph: 0.52 };
