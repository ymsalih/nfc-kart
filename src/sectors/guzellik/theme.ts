import { cardPalette } from "../palette";
import type { NameStyle, Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  cardPalette("murdum", "Mürdüm", "#f3dde4", "#7d2549"),
  cardPalette("adacayi", "Adaçayı", "#dfe9da", "#33553a"),
  cardPalette("seftali", "Şeftali", "#fbe0d3", "#8d3a22"),
  cardPalette("kum", "Kum", "#efe4cd", "#664819"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 350, tracking: "-0.035em", glyph: 0.6 };
