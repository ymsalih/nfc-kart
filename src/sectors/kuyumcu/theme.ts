import { metalPalette, mix } from "../palette";
import type { NameStyle, Palette } from "../types";

/** Kartın üstündeki bütün yazılar da metal renginde. */
export const jewel = (id: string, label: string, card: string, metal: string, accent = card): Palette => {
  const base = metalPalette(id, label, card, metal, accent);
  return { ...base, variables: { ...base.variables, "card-ink": metal, "card-line": mix(card, metal, 0.45) } };
};

export const palettes: [Palette, ...Palette[]] = [
  jewel("altin", "Siyah ve altın", "#0a0a0a", "#d0a848"),
  jewel("zumrut", "Zümrüt", "#0a4030", "#dabd7e"),
  jewel("yakut", "Yakut", "#5c1026", "#e3bd90"),
  jewel("fildisi", "Fildişi", "#f3ecdf", "#79581a", "#3a2c14"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 650, tracking: "-0.01em", glyph: 0.66 };
