import type { SectorDefinition } from "../types";
import { Background } from "./Background";
import { defaultBlocks, demo } from "./defaults";
import { PackageBoard } from "./PackageBoard";
import { share } from "./share";
import { Template } from "./Template";
import { palettes } from "./theme";

export const sporSalonu: SectorDefinition = {
  id: "spor-salonu",
  label: "Spor salonu",
  Template,
  Background,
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
  blockOverrides: { packages: PackageBoard },
  share,
  demo,
};
