import { cardPalette, mix } from "../palette";
import type { NameStyle, Palette } from "../types";

/** Koyu kart üstünde iki parlak renk. `trace`: devre yolları, `glow`: basılı kartın aydınlık köşesi. */
const neon = (id: string, label: string, card: string, first: string, second: string): Palette => {
  const base = cardPalette(id, label, card);
  return { ...base, variables: { ...base.variables, "card-muted": first, neon: first, "neon-2": second, trace: mix(card, second, 0.42), glow: mix(card, second, 0.2) } };
};

export const palettes: [Palette, ...Palette[]] = [
  neon("gece", "Gece moru", "#15112e", "#52d3e6", "#9a7bf2"),
  neon("okyanus", "Okyanus", "#0a2036", "#4fd0f0", "#5b93f5"),
  neon("terminal", "Terminal", "#0f1a16", "#5fdc97", "#35b3a4"),
  neon("grafit", "Grafit", "#1b1d22", "#ffb454", "#f0805e"),
];

export const nameStyle: NameStyle = { stretch: "100%", weight: 650, tracking: "-0.03em", glyph: 0.64 };
