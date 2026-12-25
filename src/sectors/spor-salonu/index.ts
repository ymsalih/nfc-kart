import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

export const sporSalonu: SectorDefinition = {
  id: "spor-salonu",
  label: "Spor salonu",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: [
    "campaign", "class_schedule", "packages", "lead_form", "working_hours", "location", "team", "iban", "about", "google_review", "social",
  ],
  defaultBlocks,
  primaryAction: "lead",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  leadForm: {
    title: "Deneme günü için numaranı bırak",
    noteLabel: "Hangi ders ilgini çekiyor? (isteğe bağlı)",
    submitLabel: "Numaramı bırak",
  },
  print,
  demo,
};
