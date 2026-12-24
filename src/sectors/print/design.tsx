import type { ReactNode } from "react";
import { colorsOf, getPalette } from "../resolve";
import type { ColorOf, NameStyle, SectorDefinition } from "../types";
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

export function cardFaceDesign(sector: SectorDefinition): CardFaceDesign {
  const { print, monogram, Motif } = sector;
  return {
    nameStyle: printNameStyle(sector),
    text: print?.text,
    hasMonogram: Boolean(monogram),
    isStrong: Boolean(print?.qr?.hasPlate),
    palettes: sector.palettes.map(({ id, label }) => {
      const pageColor = colorsOf(sector, id);
      const overrides = print?.colors?.[getPalette(sector, id).id];
      const color: ColorOf = (name) => overrides?.[name] ?? pageColor(name);
      return {
        id, label, swatch: pageColor("card"), card: color("card"), ink: color("card-ink"), name: overrides?.name ?? color("card-ink"), muted: color("card-muted"),
        art: print ? print.Art({ side: "front", color }) : <g transform="translate(436 20) scale(1.2)">{Motif({ color })}</g>,
      };
    }),
  };
}
