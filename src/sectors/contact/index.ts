import type { SectorDefinition } from "../types";
import { ContactTemplate } from "./ContactTemplate";
import { IbanPanel } from "./IbanPanel";

/** İletişim, sosyal medya ve IBAN ağırlıklı sektörlerin ortak yanı. Sektör yalnızca rengini, desenini ve kartını ekler. */
export const contactSector = {
  Template: ContactTemplate,
  blockOverrides: { iban: IbanPanel },
  showsEmail: true,
  hasPhoto: true,
  whatsappMessage: "Merhaba, kartınızdan ulaşıyorum.",
} satisfies Partial<SectorDefinition>;
