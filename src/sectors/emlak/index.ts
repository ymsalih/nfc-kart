import type { SectorDefinition } from "../types";
import { Background } from "./Background";
import { defaultBlocks, demo } from "./defaults";
import { share } from "./share";
import { Template } from "./Template";
import { palettes } from "./theme";

export const emlak: SectorDefinition = {
  id: "emlak",
  label: "Emlak",
  Template,
  Background,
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
  share,
  demo,
};
