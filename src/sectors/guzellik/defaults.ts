import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "campaign" },
  { type: "services" },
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

const open = { open: "10:00", close: "20:00" };

/** Tamamen kurgusal kişi ve salon. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Işıl Güneş",
    title: "Güzellik uzmanı",
    company: "Işıl Güzellik Salonu",
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: null,
  },
  organization: null,
  blocks: [
    {
      type: "services",
      data: {
        items: [
          { name: "Manikür", category: "El ve ayak", minutes: 45, price: 400 },
          { name: "Pedikür", category: "El ve ayak", minutes: 60, price: 550 },
          { name: "Kalıcı oje", category: "El ve ayak", minutes: 50, price: 500 },
          { name: "Kaş alımı", category: "Kaş ve kirpik", minutes: 15, price: 200 },
          { name: "Kirpik lifting", category: "Kaş ve kirpik", minutes: 60, price: 900 },
          { name: "Cilt bakımı", category: "Cilt", minutes: 75, price: 1200 },
          { name: "Nem bakımı", category: "Cilt", minutes: 45, price: 850 },
          { name: "Günlük makyaj", category: "Makyaj", minutes: 45, price: 900 },
          { name: "Gelin makyajı", category: "Makyaj", minutes: 120, price: null },
        ],
      },
    },
    {
      type: "packages",
      data: {
        items: [
          { name: "Bakım paketi", duration: "4 seans", price: 4200, details: "Cilt bakımı\nHer seansta kaş alımı" },
          { name: "El ve ayak paketi", duration: "3 ay", price: 2600, details: "Ayda bir manikür ve pedikür\nKalıcı oje dahil" },
        ],
      },
    },
    { type: "lead_form", data: {} },
    { type: "working_hours", data: { days: { mon: null, tue: open, wed: open, thu: open, fri: open, sat: open, sun: { open: "12:00", close: "18:00" } } } },
    { type: "location", data: { address: "Örnek Mahallesi, Çiçek Sokak No: 5\nÇankaya, Ankara", mapsUrl: null } },
    { type: "team", data: { members: [{ name: "Işıl Güneş", role: "Cilt bakımı" }, { name: "Çiğdem Şahin", role: "Tırnak bakımı" }] } },
    { type: "iban", data: {} },
    { type: "social", data: { accounts: { instagram: "ornekhesap" }, website: null, links: [] } },
  ],
};
