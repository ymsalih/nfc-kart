import type { Palette } from "../types";

/** arc-*: üstteki yaylar, açıktan koyuya. Yazı bunların üstüne gelmez. */
const shared = { bg: "#ffffff", "accent-ink": "#ffffff", field: "#ffffff", radius: "14px" };

export const palettes: [Palette, ...Palette[]] = [
  {
    id: "yesil",
    label: "Yeşil",
    variables: {
      ...shared,
      surface: "#eff5f1", ink: "#16211c", muted: "#55625b", accent: "#1f6b4a",
      line: "#d6e0da", "field-ink": "#16211c", "field-line": "#7a877f",
      "arc-1": "#e3eee7", "arc-2": "#a9cdb9", "arc-3": "#1f6b4a",
    },
  },
  {
    id: "lacivert",
    label: "Lacivert",
    variables: {
      ...shared,
      surface: "#eff3f9", ink: "#151c2a", muted: "#565f70", accent: "#234a86",
      line: "#d6dde8", "field-ink": "#151c2a", "field-line": "#7a8394",
      "arc-1": "#e3eaf5", "arc-2": "#aac0e0", "arc-3": "#234a86",
    },
  },
  {
    id: "kiremit",
    label: "Kiremit",
    variables: {
      ...shared,
      surface: "#faf2ee", ink: "#271a15", muted: "#6b5a53", accent: "#9c4222",
      line: "#ecdcd4", "field-ink": "#271a15", "field-line": "#8f7d75",
      "arc-1": "#f6e7e0", "arc-2": "#e2b49f", "arc-3": "#9c4222",
    },
  },
  {
    id: "antrasit",
    label: "Antrasit",
    variables: {
      ...shared,
      surface: "#f3f4f5", ink: "#181b1f", muted: "#5a6068", accent: "#30363e",
      line: "#dcdfe2", "field-ink": "#181b1f", "field-line": "#7d838b",
      "arc-1": "#e9ebed", "arc-2": "#b9bfc6", "arc-3": "#30363e",
    },
  },
];
