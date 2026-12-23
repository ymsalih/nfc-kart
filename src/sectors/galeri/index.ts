import type { SectorDefinition } from "../types";
import { Background } from "./Background";
import { defaultBlocks, demo } from "./defaults";
import { share } from "./share";
import { Template } from "./Template";
import { palettes } from "./theme";

export const galeri: SectorDefinition = {
  id: "galeri",
  label: "Oto galeri",
  Template,
  Background,
  palettes,
  allowedBlocks: [
    "campaign", "listing_links", "lead_form", "working_hours", "location", "about", "google_review", "social", "trade_license",
  ],
  defaultBlocks,
  requiredBlocks: ["trade_license"],
  primaryAction: "call",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  leadForm: {
    title: "Aradığın aracı yaz, bulunca arayayım",
    noteLabel: "Nasıl bir araç arıyorsun? (isteğe bağlı)",
    submitLabel: "Numaramı bırak",
  },
  share,
  demo,
};
