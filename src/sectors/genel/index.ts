import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

/** Kendi sektörü henüz tanımlı olmayan herkes. */
export const genel: SectorDefinition = {
  id: "genel",
  label: "Genel",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: [
    "campaign", "about", "services", "lead_form", "iban", "working_hours", "location", "google_review", "social",
  ],
  defaultBlocks,
  primaryAction: "whatsapp",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  leadForm: {
    title: "Numaranı bırak, seni arayayım",
    noteLabel: "Hangi konuda arayayım? (isteğe bağlı)",
    submitLabel: "Numaramı bırak",
  },
  print,
  demo,
};
