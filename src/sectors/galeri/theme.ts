import type { Palette } from "../types";

/** hill, field-ground: tepeler ve kır. road: asfalt. tyre: lastik. lane: şerit çizgisi. */
const shared = {
  bg: "#eceff1", surface: "#ffffff", ink: "#15191d", muted: "#4d565e", "accent-ink": "#ffffff",
  line: "#c3cad0", field: "#ffffff", "field-ink": "#15191d", "field-line": "#76808a", radius: "2px",
  hill: "#c3cbd1", "field-ground": "#d9dfe3", glass: "#dfe6ea", road: "#343c44", lane: "#eceff1", tyre: "#15191d", texture: "#dde2e5",
};

export const palettes: [Palette, ...Palette[]] = [
  { id: "kirmizi", label: "Kırmızı", variables: { ...shared, accent: "#b3261e" } },
  { id: "lacivert", label: "Lacivert", variables: { ...shared, accent: "#1f4079" } },
  { id: "yesil", label: "Yeşil", variables: { ...shared, accent: "#1c5f43" } },
  { id: "bakir", label: "Bakır", variables: { ...shared, accent: "#8f4a16" } },
];
