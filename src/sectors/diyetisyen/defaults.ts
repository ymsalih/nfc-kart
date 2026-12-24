import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "about" },
  { type: "health_info" },
  { type: "working_hours" },
  { type: "location" },
  { type: "social" },
];

const weekday = { open: "10:00", close: "19:00" };

/** Tamamen kurgusal kişi ve danışmanlık merkezi. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Dyt. Derya Soykan",
    title: "Diyetisyen",
    company: "Soykan Beslenme Danışmanlığı",
    phone: "+905000000000",
    whatsapp: "+905000000000",
    whatsappMessage: null,
    email: "bilgi@example.com",
  },
  organization: null,
  updatedAt: new Date("2026-12-24"),
  blocks: [
    { type: "about", data: { text: "Yetişkin ve çocuk beslenmesi üzerine çalışıyorum. Öğün atlamamak, yeterince su içmek ve tabağın yarısını sebzeye ayırmak iyi bir başlangıçtır." } },
    {
      type: "health_info",
      data: {
        specialty: "", subspecialty: "", academicTitle: "", university: "Örnek Üniversitesi, Beslenme ve Diyetetik", languages: "İngilizce",
        trainings: "", memberships: "Örnek Diyetisyenler Derneği",
      },
    },
    { type: "working_hours", data: { days: { mon: weekday, tue: weekday, wed: weekday, thu: weekday, fri: weekday, sat: { open: "10:00", close: "14:00" }, sun: null } } },
    { type: "location", data: { address: "Örnek Mahallesi, Ihlamur Sokak No: 5 Daire: 3\nKarşıyaka, İzmir", mapsUrl: null } },
    { type: "social", data: { accounts: { instagram: "ornekhesap" }, website: null, links: [] } },
  ],
};
