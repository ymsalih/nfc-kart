import { contactSector } from "../contact";
import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { Art } from "./print";
import { nameStyle, palettes } from "./theme";

/** Bir mesleğe değil kişinin kendisine ait kartvizit. */
export const sahis: SectorDefinition = {
  ...contactSector,
  id: "sahis",
  label: "Şahıs",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: ["social", "iban", "about", "location"],
  defaultBlocks,
  leadBlock: "social",
  primaryAction: "whatsapp",
  companyLabel: "Çalıştığı yer",
  monogram: true,
  print: { Art, label: "Kişisel Akıllı Kart" },
  demo,
};
