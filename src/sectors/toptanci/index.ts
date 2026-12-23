import type { SectorDefinition } from "../types";
import { Background } from "./Background";
import { defaultBlocks, demo } from "./defaults";
import { share } from "./share";
import { Template } from "./Template";
import { palettes } from "./theme";

export const toptanci: SectorDefinition = {
  id: "toptanci",
  label: "Toptancı",
  Template,
  Background,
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
  share,
  demo,
};
