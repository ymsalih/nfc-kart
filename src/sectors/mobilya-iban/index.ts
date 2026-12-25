import { ibanDemo, ibanOnlySector } from "../iban-only";
import type { SectorDefinition } from "../types";
import { Poster } from "./poster";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

/** Kasaya konan, üstünde ad yazmayan mobilyacı kartı. */
export const mobilyaIban: SectorDefinition = {
  ...ibanOnlySector,
  id: "mobilya-iban",
  label: "Mobilyacı, yalnızca IBAN",
  Poster,
  nameStyle,
  palettes,
  print,
  demo: ibanDemo("Şükrü Ağaoğlu"),
};
