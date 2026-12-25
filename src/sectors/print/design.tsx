import type { ReactNode } from "react";
import { cardColorsOf } from "../resolve";
import { scopeIds } from "./scopeIds";
import type { NameStyle, Palette, SectorDefinition } from "../types";
import { printNameStyle } from "./front";

/** Kartın ön yüzünün tarayıcıya giden hali. Sektör tanımı pakete girmesin diye çizim sunucuda hazırlanır. */
export interface CardFaceDesign {
  nameStyle: NameStyle;
  text?: NonNullable<SectorDefinition["print"]>["text"];
  hasMonogram: boolean;
  /** Çerçeveli tasarımlarda kısa yazılar da kalındır. */
  isStrong: boolean;
  palettes: { id: string; label: string; swatch: string; card: string; ink: string; name: string; muted: string; art: ReactNode }[];
}

export function cardFaceDesign(sector: SectorDefinition, palettes: Palette[] = sector.palettes): CardFaceDesign {
  const { print, monogram } = sector;
  return {
    nameStyle: printNameStyle(sector),
    text: print?.text,
    hasMonogram: Boolean(monogram),
    isStrong: Boolean(print?.qr?.hasPlate),
    palettes: palettes.map(({ id, label }) => {
      const color = cardColorsOf(sector, id);
      return {
        id, label, swatch: color.has("swatch") ? color("swatch") : color("card"), card: color("card"), ink: color("card-ink"), name: color.has("name") ? color("name") : color("card-ink"), muted: color("card-muted"),
        art: scopeIds(print?.Art({ side: "front", color }), `${sector.id}-${id}`),
      };
    }),
  };
}
