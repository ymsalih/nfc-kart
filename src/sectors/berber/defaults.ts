import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "campaign" },
  // IBAN hizmetlerden önce gelir (SPEC 12, madde 23).
  { type: "iban" },
  { type: "services" },
  { type: "team" },
  { type: "working_hours" },
  { type: "location" },
  { type: "about" },
  { type: "google_review" },
  { type: "social" },
];

const open = { open: "09:30", close: "21:00" };

/** Tamamen kurgusal kişi ve dükkân. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Cengiz Işık",
    title: "Erkek kuaförü",
    company: "Işık Berber",
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: null,
  },
  organization: null,
  blocks: [
    { type: "iban", data: {} },
    {
      type: "services",
      data: {
        items: [
          { name: "Saç kesimi", category: "Saç", minutes: 30, price: 450 },
          { name: "Çocuk saç kesimi", category: "Saç", minutes: 25, price: 350 },
          { name: "Yıkama ve fön", category: "Saç", minutes: 15, price: 200 },
          { name: "Sakal tıraşı", category: "Sakal", minutes: 20, price: 250 },
          { name: "Ustura tıraşı", category: "Sakal", minutes: 30, price: 300 },
          { name: "Saç ve sakal", category: "Birlikte", minutes: 50, price: 650 },
        ],
      },
    },
    { type: "team", data: { members: [{ name: "Cengiz Işık", role: "Usta" }, { name: "Yağız Çelik", role: "Kalfa" }, { name: "İlker Şen", role: "Çırak" }] } },
    { type: "working_hours", data: { days: { mon: null, tue: open, wed: open, thu: open, fri: open, sat: { open: "09:00", close: "22:00" }, sun: { open: "11:00", close: "18:00" } } } },
    { type: "location", data: { address: "Örnek Mahallesi, Makas Sokak No: 7\nBeşiktaş, İstanbul", mapsUrl: null } },
    { type: "about", data: { text: "Babamdan devraldığım dükkânda yirmi yıldır aynı koltuğun başındayım. Sıra beklemeden önce arayın, ne kadar bekleyeceğinizi söyleyeyim." } },
    { type: "social", data: { accounts: { instagram: "ornekhesap", tiktok: "ornekhesap" }, website: null, links: [] } },
  ],
};
