import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "iban" },
  { type: "social" },
  { type: "working_hours" },
  { type: "location" },
  { type: "about" },
];

const open = { open: "09:30", close: "19:00" };

/** Tamamen kurgusal kişi ve mağaza. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Nazlı Gümüşoğlu",
    title: "Kuyumcu ve pırlanta uzmanı",
    company: "Örnek Kuyumculuk",
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: "bilgi@example.com",
  },
  organization: null,
  blocks: [
    { type: "iban", data: {} },
    { type: "social", data: { accounts: { instagram: "ornekhesap", facebook: "ornekhesap" }, website: "https://www.example.com", links: [] } },
    { type: "working_hours", data: { days: { mon: open, tue: open, wed: open, thu: open, fri: open, sat: { open: "10:00", close: "18:00" }, sun: null } } },
    { type: "location", data: { address: "Örnek Çarşısı No: 12\nFatih, İstanbul", mapsUrl: null } },
  ],
};
