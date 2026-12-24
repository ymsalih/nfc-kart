import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [
  { type: "links" },
  { type: "cv" },
  { type: "career" },
  { type: "about" },
];

/** Tamamen kurgusal kişi, şirket ve okul. Linkler örnek alan adına gider. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Görkem Uçar",
    title: "Yazılım mühendisi",
    company: "Örnek Teknoloji",
    phone: "+905000000000",
    whatsapp: null,
    whatsappMessage: null,
    email: "bilgi@example.com",
  },
  organization: null,
  blocks: [
    {
      type: "links",
      data: {
        accounts: { linkedin: "ornekhesap", github: "ornekhesap", instagram: "ornekhesap", x: "" },
        website: "https://www.example.com",
        links: [{ label: "Medium yazılarım", url: "https://www.example.com/yazilar" }],
      },
    },
    { type: "cv", data: {} },
    {
      type: "career",
      data: {
        jobs: [{ place: "Örnek Teknoloji", detail: "Yazılım mühendisi", years: "2023'ten beri" }],
        schools: [{ place: "Örnek Üniversitesi", detail: "Bilgisayar mühendisliği", years: "2019 - 2023" }],
      },
    },
    { type: "about", data: { text: "Web uygulamaları geliştiriyorum. Son iki yıldır ödeme sistemleri üzerinde çalışıyorum, boş zamanımda açık kaynak projelere katkı veriyorum." } },
  ],
};
