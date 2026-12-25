import { healthSector } from "../health";
import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const doktor: SectorDefinition = {
  ...healthSector,
  id: "doktor",
  label: "Doktor",
  Poster,
  nameStyle,
  palettes,
  defaultBlocks,
  primaryAction: "call",
  companyLabel: "Çalıştığı yer ya da muayenehane",
  print,
  demo,
};
