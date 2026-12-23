import type { Palette } from "../types";

/** frame: kâğıdın çerçeve çizgisi. Yazıya değmez. */
const shared = {
  bg: "#ffffff", surface: "#ffffff", ink: "#1c1c1c", muted: "#5c5c5c", "accent-ink": "#ffffff",
  line: "#dedede", field: "#ffffff", "field-ink": "#1c1c1c", "field-line": "#7d7d7d", radius: "0px",
};
const ink = (id: string, label: string, color: string): Palette => ({
  id, label, variables: { ...shared, accent: color, frame: color },
});

/** Yalnızca mürekkep rengi değişir. */
export const palettes: [Palette, ...Palette[]] = [
  ink("bordo", "Bordo", "#5b1a28"),
  ink("lacivert", "Lacivert", "#1d2f4f"),
  ink("yesil", "Koyu yeşil", "#1f4034"),
  ink("siyah", "Siyah", "#1c1c1c"),
];
