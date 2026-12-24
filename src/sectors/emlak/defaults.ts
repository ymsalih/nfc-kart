import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "campaign" },
  { type: "listing_links" },
  { type: "lead_form" },
  { type: "about" },
  { type: "working_hours" },
  { type: "location" },
  { type: "google_review" },
  { type: "social" },
  { type: "trade_license" },
];

const weekday = { open: "09:00", close: "18:30" };

/** Tamamen kurgusal kişi ve ofis. Linkler örnek alan adına, Sahibinden linki sitenin ana sayfasına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Nilgün Şahinoğlu",
    title: "Gayrimenkul Danışmanı",
    company: null,
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: null,
  },
  organization: {
    name: "Çınaraltı Gayrimenkul",
    phone: null,
    address: "Örnek Mahallesi, Çınar Sokak No: 12/A\nKadıköy, İstanbul",
    mapsUrl: null,
    website: "https://www.example.com",
  },
  blocks: [
    {
      type: "campaign",
      data: { title: "Pazar günü açık ev", text: "Çınar Sokak'taki 3+1 daireyi 13.00 ile 16.00 arasında gezebilirsiniz.", endsOn: null },
    },
    {
      type: "listing_links",
      data: {
        sahibinden: "https://www.sahibinden.com",
        links: [
          { title: "Satılık portföyüm", url: "https://www.example.com/satilik" },
          { title: "Kiralık daireler", url: "https://www.example.com/kiralik" },
          { title: "Arsa ve iş yeri", url: "https://www.example.com/arsa" },
        ],
      },
    },
    { type: "lead_form", data: {} },
    {
      type: "about",
      data: {
        text: "On dört yıldır Kadıköy ve çevresinde ev alıp satanlara eşlik ediyorum. Aradığınız evi bir kez anlatmanız yeterli, uygun olanı bulduğumda ben sizi ararım.",
      },
    },
    {
      type: "working_hours",
      data: {
        days: {
          mon: weekday, tue: weekday, wed: weekday, thu: weekday, fri: weekday,
          sat: { open: "10:00", close: "16:00" }, sun: null,
        },
      },
    },
    { type: "location", data: { address: "", mapsUrl: null } },
    { type: "google_review", data: { url: "https://g.page/r/ornek/review" } },
    { type: "social", data: { accounts: { instagram: "ornekhesap", facebook: "ornekhesap", youtube: "ornekhesap" }, website: null, links: [] } },
    { type: "trade_license", data: { number: "0000000", businessName: "Çınaraltı Gayrimenkul (örnek)" } },
  ],
};
