import type { SectorDefinition } from "../types";
import { Background } from "./Background";
import { defaultBlocks, demo } from "./defaults";
import { ServiceMenu } from "./ServiceMenu";
import { share } from "./share";
import { Template } from "./Template";
import { palettes } from "./theme";

export const guzellik: SectorDefinition = {
  id: "guzellik",
  label: "Güzellik salonu",
  Template,
  Background,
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
  blockOverrides: { services: ServiceMenu },
  share,
  demo,
};
