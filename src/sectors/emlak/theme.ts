import type { Palette } from "../types";

/** hero*: üst bölüm. brass metin olarak yalnızca hero üzerinde kullanılır. texture: kat planı çizgisi. */
const shared = { "accent-ink": "#f4efe6", field: "#ffffff", radius: "4px" };

export const palettes: [Palette, ...Palette[]] = [
  {
    id: "lacivert",
    label: "Lacivert",
    variables: {
      ...shared,
      bg: "#f4efe6", surface: "#fffbf3", ink: "#14233c", muted: "#545e70", accent: "#14233c",
      line: "#d6ccb9", "field-ink": "#14233c", "field-line": "#7d8594",
      hero: "#14233c", "hero-soft": "#2b3e64", "hero-ink": "#f4efe6", brass: "#c9a46a", texture: "#ebe5d9",
    },
  },
  {
    id: "zeytin",
    label: "Zeytin",
    variables: {
      ...shared,
      bg: "#f2f0e6", surface: "#fcfbf4", ink: "#1b2a23", muted: "#52605a", accent: "#20342b",
      line: "#d2d0bf", "field-ink": "#1b2a23", "field-line": "#7b877f",
      hero: "#20342b", "hero-soft": "#385648", "hero-ink": "#f2f0e6", brass: "#cfae73", texture: "#e8e6da",
    },
  },
  {
    id: "bordo",
    label: "Bordo",
    variables: {
      ...shared,
      bg: "#f7efea", surface: "#fffaf6", ink: "#33141b", muted: "#6b5257", accent: "#431822",
      line: "#e0cdc5", "field-ink": "#33141b", "field-line": "#94797e",
      hero: "#431822", "hero-soft": "#6b3340", "hero-ink": "#f7efea", brass: "#d6ab7c", texture: "#efe5df",
    },
  },
  {
    id: "antrasit",
    label: "Antrasit",
    variables: {
      ...shared,
      bg: "#f0f0ed", surface: "#fbfbf9", ink: "#1c2026", muted: "#575d65", accent: "#23272e",
      line: "#d0d0ca", "field-ink": "#1c2026", "field-line": "#7e848c",
      hero: "#23272e", "hero-soft": "#414955", "hero-ink": "#f0f0ed", brass: "#cba86f", texture: "#e6e6e1",
    },
  },
];
