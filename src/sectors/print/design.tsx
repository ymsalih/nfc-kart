import type { ReactNode } from "react";
import { cardColorsOf, getPalette } from "../resolve";
import { scopeIds } from "./scopeIds";
import type { NameStyle, Palette, SectorDefinition } from "../types";
import { printNameStyle } from "./front";

/** Kartın ön yüzünün tarayıcıya giden hali. Sektör tanımı pakete girmesin diye çizim sunucuda hazırlanır. */
export interface CardFaceDesign {
  nameStyle: NameStyle;
  text?: NonNullable<SectorDefinition["print"]>["text"];
  /** Kartta ad yerine duran sabit yazı. */
  fixedText?: NonNullable<SectorDefinition["print"]>["fixedText"];
  hasMonogram: boolean;
  /** Çerçeveli tasarımlarda kısa yazılar da kalındır. */
  isStrong: boolean;
  palettes: (Swatch & { card: string; ink: string; name: string; muted: string; art: ReactNode })[];
}

/** Renk seçerken görünen karo. `stripe`: kartın ikinci rengi. */
export interface Swatch { id: string; label: string; swatch: string; stripe: string }

export function swatchOf(sector: Pick<SectorDefinition, "palettes" | "print">, { id, label }: Pick<Palette, "id" | "label">): Swatch {
  const color = cardColorsOf(sector, id);
  const { glow = color("card") } = getPalette(sector, id).variables;
  const [swatch] = ["swatch", "glow"].filter(color.has);
  const stripe = ["stripe", swatch === "swatch" ? "card" : "action", "name"].find(color.has) ?? (swatch === "swatch" ? "card" : "card-muted");
  return { id, label, swatch: swatch ? color(swatch) : glow, stripe: color(stripe) };
}

export function cardFaceDesign(sector: SectorDefinition, palettes: Palette[] = sector.palettes): CardFaceDesign {
  const { print, monogram } = sector;
  return {
    nameStyle: printNameStyle(sector),
    text: print?.text,
    fixedText: print?.fixedText,
    hasMonogram: Boolean(monogram),
    isStrong: Boolean(print?.qr?.hasPlate),
    palettes: palettes.map(({ id, label }) => {
      const color = cardColorsOf(sector, id);
      return {
        ...swatchOf(sector, { id, label }), card: color("card"), ink: color("card-ink"), name: color.has("name") ? color("name") : color("card-ink"), muted: color("card-muted"),
        art: scopeIds(print?.Art({ side: "front", color }), `${sector.id}-${id}`),
      };
    }),
  };
}
