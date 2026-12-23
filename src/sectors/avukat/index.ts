import type { SectorDefinition } from "../types";
import { Motif } from "./motif";
import { defaultBlocks, demo } from "./defaults";
import { checkProfile } from "./rules";
import { nameStyle, palettes } from "./theme";

/** İçeriğini TBB Reklam Yasağı Yönetmeliği sınırlar. Baro görüşü alınana kadar kapalıdır. */
export const avukat: SectorDefinition = {
  id: "avukat",
  label: "Avukat",
  needsApproval: true,
  Motif,
  nameStyle,
  palettes,
  allowedBlocks: ["lawyer_info", "location"],
  defaultBlocks,
  requiredBlocks: ["lawyer_info"],
  primaryAction: "call",
  // Dış link yok, WhatsApp düğmesi de hiç görünmez.
  whatsappMessage: "",
  policy: { externalLinks: false, brandFooter: false },
  checkProfile,
  demo,
};
