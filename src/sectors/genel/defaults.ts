import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "campaign" },
  { type: "about" },
  { type: "services" },
  { type: "lead_form" },
  { type: "iban" },
  { type: "working_hours" },
  { type: "location" },
  { type: "google_review" },
  { type: "social" },
];

const open = { open: "10:00", close: "19:00" };

/** Tamamen kurgusal kişi ve atölye. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Gülşen Doğan",
    title: "Terzi",
    company: "Doğan Dikim Atölyesi",
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: null,
  },
  organization: null,
  blocks: [
    { type: "about", data: { text: "Tadilat ve kişiye özel dikim yapıyorum. Acil işler için önce arayın, aynı gün yetişip yetişmeyeceğini söyleyeyim." } },
    {
      type: "services",
      data: {
        items: [
          { name: "Paça kısaltma", category: "", minutes: null, price: 150 },
          { name: "Fermuar değişimi", category: "", minutes: null, price: 250 },
          { name: "Bel daraltma", category: "", minutes: null, price: 300 },
          { name: "Kişiye özel elbise", category: "", minutes: null, price: null },
        ],
      },
    },
    { type: "lead_form", data: {} },
    { type: "iban", data: {} },
    { type: "working_hours", data: { days: { mon: open, tue: open, wed: open, thu: open, fri: open, sat: { open: "10:00", close: "17:00" }, sun: null } } },
    { type: "location", data: { address: "Örnek Mahallesi, İplik Sokak No: 3\nBornova, İzmir", mapsUrl: null } },
    { type: "social", data: { accounts: { instagram: "ornekhesap" }, website: "https://www.example.com", links: [] } },
  ],
};
