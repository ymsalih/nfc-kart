import { healthSector } from "../health";
import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Motif } from "./motif";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const doktor: SectorDefinition = {
  ...healthSector,
  id: "doktor",
  label: "Doktor",
  Motif,
  nameStyle,
  palettes,
  defaultBlocks,
  primaryAction: "call",
  companyLabel: "Çalıştığı yer ya da muayenehane",
  print,
  demo,
};
