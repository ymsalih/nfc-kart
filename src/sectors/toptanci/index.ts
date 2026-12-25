import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const toptanci: SectorDefinition = {
  id: "toptanci",
  label: "Toptancı",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: [
    "campaign", "catalog", "lead_form", "working_hours", "location", "company_info", "iban", "about", "google_review", "social",
  ],
  defaultBlocks,
  primaryAction: "whatsapp",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  leadForm: {
    title: "Fiyat listesi için numaranı bırak",
    noteLabel: "Hangi ürünler? (isteğe bağlı)",
    submitLabel: "Numaramı bırak",
  },
  print,
  demo,
};
