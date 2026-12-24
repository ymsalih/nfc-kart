import { contrastRatio } from "@/lib/contrast";
import type { BaseVariable, Palette } from "./types";

/** İki hex rengi karıştırır. 0: yalnızca a, 1: yalnızca b. */
export function mix(a: string, b: string, amount: number): string {
  const channel = (hex: string, index: number) => parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(channel(a, i) * (1 - amount) + channel(b, i) * amount).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Bir paleti tek renkten kurar: kartın rengi. Sayfanın geri kalanı beyaz ve nötrdür, renk yalnızca
 * kartta ve asıl düğmede bulunur. Açık renkli kartta yazı ve düğme `accent` rengindedir.
 */
export function cardPalette(id: string, label: string, card: string, accent = card): Palette {
  const ink = accent === card ? "#ffffff" : accent;
  const motif = mix(card, ink, 0.085);
  // Unvan desenin üstüne de gelebilir: okunduğu kadar soluk olur.
  const muted = [0.24, 0.18, 0.12, 0.06].map((amount) => mix(ink, card, amount)).find((color) => contrastRatio(color, motif) >= 4.5) ?? ink;
  const variables: Record<BaseVariable, string> = {
    bg: "#ffffff", surface: mix("#ffffff", accent, 0.045), ink: "#16181c", muted: "#5d6269", accent, "accent-ink": "#ffffff",
    line: "#e4e5e8", field: "#ffffff", "field-ink": "#16181c", "field-line": "#878c94", radius: "14px",
    card, "card-ink": ink, "card-muted": muted, "card-motif": motif, "card-line": mix(card, ink, 0.28),
  };
  return { id, label, variables };
}

/** Koyu ya da açık kart üstünde metal renkli ince çizgiler. `metal`: çerçeve ve simge, `glow`: basılı kartın aydınlık köşesi. */
export function metalPalette(id: string, label: string, card: string, metal: string, accent = card): Palette {
  const base = cardPalette(id, label, card, accent);
  return { ...base, variables: { ...base.variables, "card-muted": metal, metal, glow: mix(card, accent === card ? metal : "#ffffff", accent === card ? 0.1 : 0.45) } };
}
