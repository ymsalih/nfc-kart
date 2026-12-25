import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { checkProfile } from "./rules";
import { print } from "./print";
import { nameStyle, palettes } from "./theme";

/** İçeriğini TBB Reklam Yasağı Yönetmeliği sınırlar. OPEN_SECTORS ile açılır. */
export const avukat: SectorDefinition = {
  id: "avukat",
  label: "Avukat",
  needsApproval: true,
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: ["lawyer_info", "location"],
  defaultBlocks,
  primaryAction: "call",
  // Dış link yok, WhatsApp düğmesi de hiç görünmez.
  whatsappMessage: "",
  policy: { externalLinks: false, brandFooter: false },
  checkProfile,
  print,
  demo,
};
