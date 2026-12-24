import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "services" },
  { type: "lead_form" },
  { type: "about" },
  { type: "career" },
  { type: "working_hours" },
  { type: "location" },
  { type: "iban" },
  { type: "google_review" },
  { type: "social" },
];

const evening = { open: "16:00", close: "21:00" };
const weekend = { open: "10:00", close: "18:00" };

/** Tamamen kurgusal kişi. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Elif Baysal",
    title: "Matematik öğretmeni",
    company: null,
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: "bilgi@example.com",
  },
  organization: null,
  blocks: [
    {
      type: "services",
      data: {
        items: [
          { name: "5. – 8. sınıf matematik", category: "Birebir ders", minutes: 60, price: 900 },
          { name: "9. – 12. sınıf matematik", category: "Birebir ders", minutes: 60, price: 1100 },
          { name: "LGS hazırlık", category: "Sınav hazırlığı", minutes: 90, price: 1400 },
          { name: "TYT ve AYT hazırlık", category: "Sınav hazırlığı", minutes: 90, price: 1600 },
        ],
      },
    },
    { type: "lead_form", data: {} },
    { type: "about", data: { text: "On yıldır matematik öğretiyorum. Dersler yüz yüze ya da görüntülü yapılır, her dersten sonra o haftanın çalışma listesini gönderirim." } },
    {
      type: "career",
      data: {
        jobs: [],
        schools: [{ place: "Örnek Üniversitesi", detail: "Matematik öğretmenliği", years: "2012 - 2016" }],
      },
    },
    { type: "working_hours", data: { days: { mon: evening, tue: evening, wed: evening, thu: evening, fri: null, sat: weekend, sun: weekend } } },
    { type: "iban", data: {} },
  ],
};
