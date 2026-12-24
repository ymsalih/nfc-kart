import type { SectorDefinition } from "../types";
import { Motif } from "./motif";
import { defaultBlocks, demo } from "./defaults";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const berber: SectorDefinition = {
  id: "berber",
  label: "Berber",
  Motif,
  nameStyle,
  palettes,
  allowedBlocks: ["campaign", "services", "iban", "team", "working_hours", "location", "about", "google_review", "social"],
  defaultBlocks,
  primaryAction: "call",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  print,
  demo,
};
