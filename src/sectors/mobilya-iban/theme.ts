import { metalPalette } from "../palette";
import { plateCard } from "../print/style";
import type { Palette } from "../types";

export const palettes: [Palette, ...Palette[]] = [
  metalPalette("ceviz", "Ceviz", "#5a3017", "#f0c388"),
  metalPalette("yesil", "Çam yeşili", "#124a38", "#e8c48c"),
  metalPalette("antrasit", "Antrasit", "#1c2530", "#dcbd92"),
  metalPalette("keten", "Keten", "#efe6d8", "#7a4a20", "#4a2d18"),
];

export const { nameStyle } = plateCard;
