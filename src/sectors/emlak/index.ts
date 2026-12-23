import type { SectorDefinition } from "../types";
import { Motif } from "./motif";
import { defaultBlocks, demo } from "./defaults";
import { nameStyle, palettes } from "./theme";

export const emlak: SectorDefinition = {
  id: "emlak",
  label: "Emlak",
  Motif,
  nameStyle,
  palettes,
  allowedBlocks: [
    "campaign", "listing_links", "lead_form", "about", "working_hours",
    "location", "google_review", "social", "trade_license",
  ],
  defaultBlocks,
  requiredBlocks: ["trade_license"],
  primaryAction: "whatsapp",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  leadForm: {
    title: "Numaranı bırak, uygun ev çıkınca arayayım",
    noteLabel: "Nasıl bir yer arıyorsun? (isteğe bağlı)",
    submitLabel: "Numaramı bırak",
  },
  demo,
};
