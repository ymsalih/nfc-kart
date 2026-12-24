import { healthSector } from "../health";
import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Motif } from "./motif";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const diyetisyen: SectorDefinition = {
  ...healthSector,
  id: "diyetisyen",
  label: "Diyetisyen",
  Motif,
  nameStyle,
  palettes,
  defaultBlocks,
  primaryAction: "whatsapp",
  companyLabel: "Çalıştığı yer ya da danışmanlık merkezi",
  print,
  demo,
};
