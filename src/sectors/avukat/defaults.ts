import type { SectorDefinition } from "../types";

export const defaultBlocks: SectorDefinition["defaultBlocks"] = [{ type: "lawyer_info" }, { type: "location" }];

/** Tamamen kurgusal kişi ve büro. Numaralar geçersiz, adresler örnek alan adındadır. */
export const demo: SectorDefinition["demo"] = {
  profile: {
    fullName: "Zeynep Çağlar Işık",
    title: "Avukat",
    company: "Işık Hukuk Bürosu",
    phone: "+905000000000",
    whatsapp: null,
    whatsappMessage: null,
    email: "bilgi@example.com",
  },
  organization: null,
  blocks: [
    {
      type: "lawyer_info",
      data: {
        academicTitle: "", barAssociation: "Örnek Barosu", barNumber: "00000", unionNumber: "000000", startedOn: "2012-09-14",
        university: "Örnek Üniversitesi Hukuk Fakültesi", languages: "İngilizce, Almanca",
        areas: "İş hukuku\nAile hukuku\nMiras hukuku\nGayrimenkul hukuku\nTicaret hukuku",
        email: "bilgi@example.com", kep: "ornek.avukat@kep.example.com",
      },
    },
    { type: "location", data: { address: "Örnek Mahallesi, Adliye Caddesi No: 12 Kat: 3\nBornova, İzmir", mapsUrl: null } },
  ],
};
