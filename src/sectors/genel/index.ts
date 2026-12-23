import type { SectorDefinition } from "../types";
import { Motif } from "./motif";
import { defaultBlocks, demo } from "./defaults";
import { nameStyle, palettes } from "./theme";

/** Kendi sektörü henüz tanımlı olmayan herkes. */
export const genel: SectorDefinition = {
  id: "genel",
  label: "Genel",
  Motif,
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
  demo,
};
