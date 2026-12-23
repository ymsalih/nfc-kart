import type { Palette } from "../types";

/** hero: üst bölüm. track: pistin zemini. board: ders programı panosu. plate: ağırlık plakaları. */
const shared = {
  bg: "#f4f4f0", surface: "#ffffff", ink: "#121212", muted: "#55554f", "accent-ink": "#ffffff",
  line: "#cfcfc6", field: "#ffffff", "field-ink": "#121212", "field-line": "#7d7d75", radius: "4px",
  "hero-ink": "#ffffff", plate: "#121212", board: "#121212", "board-ink": "#f4f4f0", "board-line": "#45453f", texture: "#e8e8e2",
};

export const palettes: [Palette, ...Palette[]] = [
  { id: "turuncu", label: "Turuncu", variables: { ...shared, accent: "#c23400", hero: "#c23400", track: "#a32b00" } },
  { id: "mavi", label: "Mavi", variables: { ...shared, accent: "#1c4fa8", hero: "#1c4fa8", track: "#163f88" } },
  { id: "yesil", label: "Yeşil", variables: { ...shared, accent: "#126b41", hero: "#126b41", track: "#0d5532" } },
  { id: "kirmizi", label: "Kırmızı", variables: { ...shared, accent: "#b01c2e", hero: "#b01c2e", track: "#8f1323" } },
];
