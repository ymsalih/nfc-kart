import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const guzellik: SectorDefinition = {
  id: "guzellik",
  label: "Güzellik salonu",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: [
    "campaign", "services", "packages", "lead_form", "working_hours", "location", "team", "iban", "about", "google_review", "social",
  ],
  defaultBlocks,
  primaryAction: "whatsapp",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  leadForm: {
    title: "Numaranı bırak, randevu için arayalım",
    noteLabel: "Hangi hizmet için? (isteğe bağlı)",
    submitLabel: "Numaramı bırak",
  },
  // Tıbbi işlem tanıtımı yapılamaz (SPEC, bölüm 7.3).
  contentWarnings: [{
    terms: ["botoks", "botox", "dolgu", "mezoterapi", "prp", "lazer", "tedavi"],
    message: "Güzellik salonları tıbbi işlem tanıtamaz. Bu ifadeyi sayfanızdan çıkarın ya da bize sorun.",
  }],
  print,
  demo,
};
