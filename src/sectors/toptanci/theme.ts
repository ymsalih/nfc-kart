import type { Palette } from "../types";

/** stage: rafların arkası. box, box-alt: koliler. rack: raf ayakları ve kolilerin çizgileri. */
const shared = {
  bg: "#ffffff", ink: "#1a1f2b", muted: "#545c6b", "accent-ink": "#ffffff", line: "#d5d9e1",
  field: "#ffffff", "field-ink": "#1a1f2b", "field-line": "#7a8294", radius: "0px", rack: "#1a1f2b", box: "#ffffff",
};

export const palettes: [Palette, ...Palette[]] = [
  { id: "mavi", label: "Mavi", variables: { ...shared, accent: "#1d4ed8", surface: "#eef3fe", stage: "#1d4ed8", "box-alt": "#c5d6fb", texture: "#f1f4fb" } },
  { id: "yesil", label: "Yeşil", variables: { ...shared, accent: "#0f6848", surface: "#ebf5f0", stage: "#0f6848", "box-alt": "#bfe0d1", texture: "#eff6f3" } },
  { id: "kiremit", label: "Kiremit", variables: { ...shared, accent: "#a63c12", surface: "#fdf1eb", stage: "#a63c12", "box-alt": "#f6cdb9", texture: "#fbf3ef" } },
  { id: "grafit", label: "Grafit", variables: { ...shared, accent: "#3b4558", surface: "#f1f3f6", stage: "#4b566b", "box-alt": "#cfd5df", texture: "#f2f4f7" } },
];
