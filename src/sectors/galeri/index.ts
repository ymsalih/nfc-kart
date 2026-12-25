import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const galeri: SectorDefinition = {
  id: "galeri",
  label: "Oto galeri",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: [
    "campaign", "listing_links", "lead_form", "working_hours", "location", "about", "google_review", "social", "trade_license",
  ],
  defaultBlocks,
  primaryAction: "call",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  leadForm: {
    title: "Aradığın aracı yaz, bulunca arayayım",
    noteLabel: "Nasıl bir araç arıyorsun? (isteğe bağlı)",
    submitLabel: "Numaramı bırak",
  },
  print,
  demo,
};
