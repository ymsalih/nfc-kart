import type { SectorDefinition } from "../types";
import { Background } from "./Background";
import { defaultBlocks, demo } from "./defaults";
import { checkProfile } from "./rules";
import { share } from "./share";
import { Template } from "./Template";
import { palettes } from "./theme";

/** İçeriğini TBB Reklam Yasağı Yönetmeliği sınırlar. Baro görüşü alınana kadar kapalıdır. */
export const avukat: SectorDefinition = {
  id: "avukat",
  label: "Avukat",
  needsApproval: true,
  Template,
  Background,
  palettes,
  allowedBlocks: ["lawyer_info", "location"],
  defaultBlocks,
  requiredBlocks: ["lawyer_info"],
  primaryAction: "call",
  // Dış link yok, WhatsApp düğmesi de hiç görünmez.
  whatsappMessage: "",
  policy: { externalLinks: false, brandFooter: false },
  checkProfile,
  share,
  demo,
};
