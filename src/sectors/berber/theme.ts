import type { Palette } from "../types";

/** board*: fiyat tabelası. scene: tezgâhın arkasındaki aynalar. pole*: berber direği, bütün paletlerde aynı. */
const shared = {
  ink: "#f2ece2", field: "#f2ece2", "field-ink": "#161412", "field-line": "#857e74", radius: "2px",
  board: "#f2ece2", "board-ink": "#161412", "pole-red": "#c8102e", "pole-blue": "#1f3a93",
};

export const palettes: [Palette, ...Palette[]] = [
  {
    id: "siyah",
    label: "Siyah",
    variables: {
      ...shared,
      bg: "#111111", surface: "#1e1d1b", muted: "#b8b0a4", accent: "#f05a5f", "accent-ink": "#111111",
      line: "#45413c", scene: "#2a2826",
    },
  },
  {
    id: "gece",
    label: "Gece mavisi",
    variables: {
      ...shared,
      bg: "#0e1524", surface: "#192338", muted: "#aeb5c4", accent: "#f2b544", "accent-ink": "#0e1524",
      line: "#37435c", scene: "#212d47",
    },
  },
  {
    id: "yesil",
    label: "Koyu yeşil",
    variables: {
      ...shared,
      bg: "#0e1c17", surface: "#172b24", muted: "#aebcb4", accent: "#e8a33d", "accent-ink": "#0e1c17",
      line: "#354d43", scene: "#1f3a30",
    },
  },
  {
    id: "kahve",
    label: "Kahve",
    variables: {
      ...shared,
      bg: "#1d1310", surface: "#2c1e19", muted: "#c2b1a6", accent: "#f0824f", "accent-ink": "#1d1310",
      line: "#51392f", scene: "#3a2820",
    },
  },
];
