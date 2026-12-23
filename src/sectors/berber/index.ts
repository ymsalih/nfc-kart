import type { SectorDefinition } from "../types";
import { Background } from "./Background";
import { defaultBlocks, demo } from "./defaults";
import { PriceBoard } from "./PriceBoard";
import { share } from "./share";
import { Template } from "./Template";
import { palettes } from "./theme";

export const berber: SectorDefinition = {
  id: "berber",
  label: "Berber",
  Template,
  Background,
  palettes,
  allowedBlocks: ["campaign", "services", "iban", "team", "working_hours", "location", "about", "google_review", "social"],
  defaultBlocks,
  primaryAction: "call",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  blockOverrides: { services: PriceBoard },
  share,
  demo,
};
