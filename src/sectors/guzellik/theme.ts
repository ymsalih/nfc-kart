import type { Palette } from "../types";

/** petal: çiçeğin dolgusu. leaf: yaprakların dolgusu. texture: sayfadaki seyrek dallar. */
const shared = { bg: "#ffffff", "accent-ink": "#ffffff", field: "#ffffff", radius: "20px" };

export const palettes: [Palette, ...Palette[]] = [
  {
    id: "murdum",
    label: "Mürdüm",
    variables: {
      ...shared,
      surface: "#f6eef1", ink: "#2b1b24", muted: "#6b5560", accent: "#8c2f55",
      line: "#e3cfd7", "field-ink": "#2b1b24", "field-line": "#957d88",
      petal: "#eccfda", leaf: "#fbf6f8", texture: "#f8f1f4",
    },
  },
  {
    id: "adacayi",
    label: "Adaçayı",
    variables: {
      ...shared,
      surface: "#eef3ec", ink: "#1e2a21", muted: "#55645a", accent: "#456a4c",
      line: "#cfdccd", "field-ink": "#1e2a21", "field-line": "#7c8c80",
      petal: "#cfe0cc", leaf: "#f8fbf7", texture: "#f1f6f0",
    },
  },
  {
    id: "seftali",
    label: "Şeftali",
    variables: {
      ...shared,
      surface: "#faefe9", ink: "#2e1c16", muted: "#6e574e", accent: "#a1452b",
      line: "#ecd3c8", "field-ink": "#2e1c16", "field-line": "#988077",
      petal: "#f5cfbf", leaf: "#fdf8f5", texture: "#fbf3ef",
    },
  },
  {
    id: "kum",
    label: "Kum",
    variables: {
      ...shared,
      surface: "#f5f0e6", ink: "#2a241a", muted: "#665d4d", accent: "#7a5823",
      line: "#e0d6c2", "field-ink": "#2a241a", "field-line": "#8f8570",
      petal: "#ead9b6", leaf: "#fcfaf5", texture: "#f8f4ec",
    },
  },
];
