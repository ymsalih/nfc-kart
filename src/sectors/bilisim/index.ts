import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Motif } from "./motif";
import { Art } from "./print";
import { nameStyle, palettes } from "./theme";

/** Yazılım ve bilgisayar mühendisleri, geliştiriciler, bu bölümlerin öğrencileri. */
export const bilisim: SectorDefinition = {
  id: "bilisim",
  label: "Bilişim",
  Motif,
  nameStyle,
  palettes,
  allowedBlocks: ["links", "cv", "career", "about"],
  defaultBlocks,
  primaryAction: "email",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  companyLabel: "Çalıştığı yer ya da okulu",
  print: { Art, label: "Yazılım Sektörü" },
  demo,
};
