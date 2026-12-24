import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "health_info" },
  { type: "working_hours" },
  { type: "location" },
  { type: "about" },
  { type: "social" },
];

const weekday = { open: "09:00", close: "17:30" };

/** Tamamen kurgusal kişi ve muayenehane. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Uzm. Dr. Selin Aktuğ",
    title: "İç hastalıkları",
    company: "Aktuğ Muayenehanesi",
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: "bilgi@example.com",
  },
  organization: null,
  updatedAt: new Date("2026-12-24"),
  blocks: [
    {
      type: "health_info",
      data: {
        specialty: "İç hastalıkları", subspecialty: "", academicTitle: "", university: "Örnek Üniversitesi Tıp Fakültesi", languages: "İngilizce",
        trainings: "", memberships: "Örnek İç Hastalıkları Derneği",
      },
    },
    { type: "working_hours", data: { days: { mon: weekday, tue: weekday, wed: weekday, thu: weekday, fri: weekday, sat: null, sun: null } } },
    { type: "location", data: { address: "Örnek Mahallesi, Sağlık Caddesi No: 8 Kat: 2\nÇankaya, Ankara", mapsUrl: null } },
    { type: "about", data: { text: "Yetişkinlerde tansiyon, şeker ve tiroit hastalıklarının takibiyle ilgileniyorum. Düzenli uyku, hareket ve yılda bir kontrol, bu hastalıkların erken fark edilmesine yardımcı olur." } },
    { type: "social", data: { accounts: { instagram: "ornekhesap", linkedin: "ornekhesap" }, website: null, links: [] } },
  ],
};
