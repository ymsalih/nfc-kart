import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { LessonsView } from "./LessonsView";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const ogretmen: SectorDefinition = {
  id: "ogretmen",
  label: "Öğretmen",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: [
    "campaign", "services", "packages", "lead_form", "about", "career", "working_hours", "location", "iban", "google_review", "social",
  ],
  defaultBlocks,
  blockOverrides: { services: LessonsView },
  navLabels: { services: "Dersler" },
  primaryAction: "whatsapp",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  companyLabel: "Çalıştığı okul ya da kurs",
  showsEmail: true,
  leadForm: {
    title: "Numaranı bırak, ders için arayayım",
    noteLabel: "Hangi ders, kaçıncı sınıf? (isteğe bağlı)",
    submitLabel: "Numaramı bırak",
  },
  print,
  demo,
};
