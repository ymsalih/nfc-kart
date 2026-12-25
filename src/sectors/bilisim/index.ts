import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Poster } from "./poster";
import { Art } from "./print";
import { nameStyle, palettes } from "./theme";

/** Yazılım ve bilgisayar mühendisleri, geliştiriciler, bu bölümlerin öğrencileri. */
export const bilisim: SectorDefinition = {
  id: "bilisim",
  label: "Bilişim",
  Poster,
  nameStyle,
  palettes,
  allowedBlocks: ["links", "cv", "career", "about"],
  defaultBlocks,
  primaryAction: "email",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
  companyLabel: "Çalıştığı yer ya da okulu",
  print: { Art, label: "Yazılım Sektörü", colors: Object.fromEntries(palettes.map(({ id, variables }) => [id, { action: variables.neon!, tint: variables["neon-2"]!, swatch: variables["neon-2"]! }])) },
  demo,
};
