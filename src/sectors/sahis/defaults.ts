import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "social" },
  { type: "iban" },
  { type: "about" },
  { type: "location" },
];

/** Tamamen kurgusal kişi. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Kerem Aydoğan",
    title: "Girişimci",
    company: null,
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: "bilgi@example.com",
  },
  organization: null,
  photo: "/ornek-kisi.jpg",
  blocks: [
    {
      type: "social",
      data: {
        accounts: { instagram: "ornekhesap", linkedin: "ornekhesap", x: "ornekhesap", youtube: "ornekhesap" },
        website: "https://www.example.com",
        links: [],
      },
    },
    { type: "iban", data: {} },
    { type: "about", data: { text: "Küçük işletmelere büyüme ve satış konusunda danışmanlık veriyorum. Bir kahve içip işini konuşmak istersen yazman yeterli." } },
  ],
};
