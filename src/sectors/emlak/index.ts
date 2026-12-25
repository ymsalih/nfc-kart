import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const emlak: SectorDefinition = {
  id: "emlak",
  label: "Emlak",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: [
    "campaign", "listing_links", "lead_form", "about", "working_hours",
    "location", "google_review", "social", "trade_license",
  ],
  defaultBlocks,
  primaryAction: "whatsapp",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  leadForm: {
    title: "Numaranı bırak, uygun ev çıkınca arayayım",
    noteLabel: "Nasıl bir yer arıyorsun? (isteğe bağlı)",
    submitLabel: "Numaramı bırak",
  },
  print,
  demo,
};
