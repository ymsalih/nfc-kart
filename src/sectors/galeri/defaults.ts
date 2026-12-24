import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "campaign" },
  { type: "listing_links" },
  { type: "lead_form" },
  { type: "working_hours" },
  { type: "location" },
  { type: "about" },
  { type: "google_review" },
  { type: "social" },
  { type: "trade_license" },
];

const weekday = { open: "09:00", close: "19:00" };

/** Tamamen kurgusal kişi ve galeri. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Çağrı Yıldız",
    title: "Satış danışmanı",
    company: "Yolüstü Oto Galeri",
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: null,
  },
  organization: null,
  blocks: [
    {
      type: "listing_links",
      data: {
        sahibinden: "https://www.sahibinden.com",
        links: [
          { title: "Galerideki araçlar", url: "https://www.example.com/araclar" },
          { title: "Ticari araçlar", url: "https://www.example.com/ticari" },
        ],
      },
    },
    { type: "lead_form", data: {} },
    { type: "working_hours", data: { days: { mon: weekday, tue: weekday, wed: weekday, thu: weekday, fri: weekday, sat: weekday, sun: { open: "11:00", close: "17:00" } } } },
    { type: "location", data: { address: "Örnek Mahallesi, Galericiler Sitesi 4. Blok No: 18\nSelçuklu, Konya", mapsUrl: null } },
    { type: "about", data: { text: "On bir yıldır ikinci el araç alıp satıyorum. Her aracın ekspertiz raporunu görüşmeden önce gönderirim, istersen kendi ustana da baktırırsın." } },
    { type: "social", data: { accounts: { instagram: "ornekhesap", youtube: "ornekhesap" }, website: null, links: [] } },
    { type: "trade_license", data: { number: "0000000", businessName: "Yolüstü Oto Galeri (örnek)" } },
  ],
};
