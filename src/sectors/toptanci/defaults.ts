import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "campaign" },
  { type: "catalog" },
  { type: "lead_form" },
  { type: "working_hours" },
  { type: "location" },
  { type: "company_info" },
  { type: "iban" },
  { type: "about" },
  { type: "google_review" },
  { type: "social" },
];

const weekday = { open: "08:30", close: "18:30" };

/** Tamamen kurgusal kişi ve firma. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Doğan Işıklı",
    title: "Satış sorumlusu",
    company: "Işıklı Ambalaj Toptan",
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: null,
  },
  organization: null,
  blocks: [
    {
      type: "catalog",
      data: {
        items: [
          { name: "Karton bardak 200 ml", category: "Bardak ve kapak", packSize: 1000, minOrder: "2 koli", price: 0.95 },
          { name: "Karton bardak 350 ml", category: "Bardak ve kapak", packSize: 500, minOrder: "2 koli", price: 1.6 },
          { name: "Bardak kapağı 90 mm", category: "Bardak ve kapak", packSize: 1000, minOrder: "1 koli", price: 0.7 },
          { name: "Kraft çanta, büyük boy", category: "Çanta", packSize: 250, minOrder: "4 koli", price: 6.25 },
          { name: "Kraft çanta, orta boy", category: "Çanta", packSize: 300, minOrder: "4 koli", price: 4.75 },
          { name: "Yemek kabı 500 ml, kapaklı", category: "Paket servis", packSize: 200, minOrder: "3 koli", price: 5.4 },
          { name: "Sos kabı 30 ml", category: "Paket servis", packSize: 2000, minOrder: "1 koli", price: null },
          { name: "Dispenser peçete", category: "Paket servis", packSize: 18, minOrder: "5 koli", price: 42 },
          { name: "Streç film 30 cm", category: "Mutfak", packSize: 6, minOrder: "2 koli", price: 210 },
          { name: "Pişirme kâğıdı, 500 yaprak", category: "Mutfak", packSize: 10, minOrder: "1 koli", price: 165 },
        ],
        catalogUrl: "https://www.example.com/katalog",
      },
    },
    { type: "lead_form", data: {} },
    { type: "working_hours", data: { days: { mon: weekday, tue: weekday, wed: weekday, thu: weekday, fri: weekday, sat: { open: "09:00", close: "14:00" }, sun: null } } },
    { type: "location", data: { address: "Örnek Mahallesi, Toptancılar Sitesi 7. Cadde No: 31\nBornova, İzmir", mapsUrl: null } },
    { type: "company_info", data: { legalName: "Işıklı Ambalaj Ltd. Şti. (örnek)", taxOffice: "Örnek Vergi Dairesi", taxNumber: "0000000000", regions: "İzmir, Manisa ve Aydın. Haftada iki gün." } },
    { type: "iban", data: {} },
  ],
};
