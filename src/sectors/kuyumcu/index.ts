import { contactSector } from "../contact";
import { OpenIbanPanel } from "../contact/IbanPanel";
import type { SectorDefinition } from "../types";
import { defaultBlocks, demo } from "./defaults";
import { Corner, Motif } from "./motif";
import { Art } from "./print";
import { nameStyle, palettes } from "./theme";

/** Kuyumcular, sarraflar ve pırlanta satanlar. */
export const kuyumcu: SectorDefinition = {
  ...contactSector,
  id: "kuyumcu",
  label: "Kuyumcu ve pırlanta",
  Motif,
  Corner,
  nameStyle,
  palettes,
  allowedBlocks: ["iban", "social", "working_hours", "location", "about"],
  defaultBlocks,
  // Kuyumcunun müşterisi en çok IBAN'ı arar: en üstte ve açık gelir, ilk dokunuşta kopyalanır.
  leadBlock: "iban",
  blockOverrides: { ...contactSector.blockOverrides, iban: OpenIbanPanel },
  primaryAction: "whatsapp",
  print: {
    Art, label: "KUYUMCULUK SEKTÖRÜ", hasBand: false,
    text: { width: 660, name: [258, 74], title: [345, 40], tap: [468, 31] },
    qr: { top: 118, module: 15 },
  },
  demo,
};
