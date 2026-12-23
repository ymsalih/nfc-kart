import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "campaign" },
  { type: "class_schedule" },
  { type: "packages" },
  { type: "lead_form" },
  { type: "working_hours" },
  { type: "location" },
  { type: "team" },
  { type: "iban" },
  { type: "about" },
  { type: "google_review" },
  { type: "social" },
];

const open = { open: "07:00", close: "23:00" };

/** Tamamen kurgusal kişi ve salon. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Tuğçe Kılıç",
    title: "Salon müdürü",
    company: "Kulvar Spor Salonu",
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: null,
  },
  organization: null,
  blocks: [
    {
      type: "class_schedule",
      data: {
        classes: [
          { name: "Sabah yogası", days: ["mon", "wed", "fri"], start: "07:30", end: "08:30", trainer: "Ezgi Şen" },
          { name: "Pilates", days: ["tue", "thu", "sat"], start: "10:00", end: "11:00", trainer: "Ezgi Şen" },
          { name: "Fonksiyonel antrenman", days: ["mon", "wed", "fri"], start: "18:30", end: "19:30", trainer: "Tuğçe Kılıç" },
          { name: "Boks", days: ["tue", "thu"], start: "19:00", end: "20:00", trainer: "Yiğit Acar" },
          { name: "Bisiklet", days: ["mon", "wed", "sat"], start: "20:00", end: "20:45", trainer: "Yiğit Acar" },
          { name: "Esneme", days: ["sun"], start: "12:00", end: "12:45", trainer: "Ezgi Şen" },
        ],
      },
    },
    {
      type: "packages",
      data: {
        items: [
          { name: "Aylık", duration: "1 ay", price: 1800, details: "Salon kullanımı\nHaftada 2 grup dersi" },
          { name: "Üç aylık", duration: "3 ay", price: 4800, details: "Salon kullanımı\nSınırsız grup dersi" },
          { name: "Yıllık", duration: "12 ay", price: 15600, details: "Salon kullanımı\nSınırsız grup dersi\nAyda 1 özel ders" },
        ],
      },
    },
    { type: "lead_form", data: {} },
    { type: "working_hours", data: { days: { mon: open, tue: open, wed: open, thu: open, fri: open, sat: { open: "09:00", close: "21:00" }, sun: { open: "10:00", close: "18:00" } } } },
    { type: "location", data: { address: "Örnek Mahallesi, Kulvar Caddesi No: 12\nNilüfer, Bursa", mapsUrl: null } },
    { type: "team", data: { members: [{ name: "Ezgi Şen", role: "Yoga ve pilates" }, { name: "Yiğit Acar", role: "Boks ve bisiklet" }] } },
    { type: "iban", data: {} },
    { type: "social", data: { accounts: { instagram: "ornekhesap", youtube: "ornekhesap" }, website: null, links: [] } },
  ],
};
