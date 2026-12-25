import { plateCard } from "../print/style";
import type { SectorDefinition } from "../types";
import { IbanSheet } from "./IbanSheet";
import { IbanTemplate } from "./IbanTemplate";

/** Panelle uğraşmayan esnaf için: kartın üstünde ad yazmaz, okutunca yalnızca ad soyad ve IBAN çıkar. */
export const ibanOnlySector = {
  onlyIban: true,
  Template: IbanTemplate,
  blockOverrides: { iban: IbanSheet },
  allowedBlocks: ["iban"],
  defaultBlocks: [{ type: "iban" }],
  primaryAction: "call",
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
} satisfies Partial<SectorDefinition>;

/** Basılı kartın ortak yanı: ad yerine büyük "IBAN" yazısı. */
export const ibanCard = {
  ...plateCard,
  nameStyle: { ...plateCard.nameStyle, tracking: "0.01em" },
  fixedText: { name: "IBAN", title: "Hesap bilgileri", kind: "IBAN KARTI" },
  text: { width: 640, name: [264, 118], title: [398, 34], tap: [472, 30] },
} satisfies Partial<NonNullable<SectorDefinition["print"]>>;

export const ibanDemo = (fullName: string): SectorDefinition["demo"] => ({
  profile: { fullName, title: null, company: null, phone: null, whatsapp: null, whatsappMessage: null, email: null },
  organization: null,
  blocks: [{ type: "iban", data: {} }],
});
