import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const berber: SectorDefinition = {
  id: "berber",
  label: "Berber",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: ["campaign", "services", "iban", "team", "working_hours", "location", "about", "google_review", "social"],
  defaultBlocks,
  primaryAction: "call",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  print,
  demo,
};
