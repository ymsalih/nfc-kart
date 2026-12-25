import { ibanDemo, ibanOnlySector } from "../iban-only";
import { nameStyle } from "../kuyumcu/theme";
import type { SectorDefinition } from "../types";
import { Poster } from "./poster";
import { print } from "./print";
import { palettes } from "./theme";

/** Vitrine ya da kasaya konan, üstünde ad yazmayan kuyumcu kartı. */
export const kuyumcuIban: SectorDefinition = {
  ...ibanOnlySector,
  id: "kuyumcu-iban",
  label: "Kuyumcu, yalnızca IBAN",
  Poster,
  nameStyle,
  palettes,
  print,
  demo: ibanDemo("Orhan Sarıkaya"),
};
