import { claimMessage, findClaim } from "@/blocks/lawyer_info/claims";
import { isNameSlug } from "@/lib/slug";
import type { SectorDefinition } from "../types";

/** Reklam yasağı: ad, unvan, büro adı ve adres (SPEC, bölüm 7.3). Diğer bilgileri blok kendi denetler. */
export const checkProfile: NonNullable<SectorDefinition["checkProfile"]> = ({ fullName, title, company, slug }) => {
  // Soyadı Uzman olan avukat kendi adını yazabilir, "Boşanma Uzmanı Ali" yazamaz.
  const names = fullName.toLocaleLowerCase("tr-TR").split(/\s+/);
  const claimIn = (text: string) =>
    findClaim(text.split(/\s+/).filter((word) => !names.includes(word.toLocaleLowerCase("tr-TR"))).join(" "));
  const nameClaim = findClaim(fullName.replace(/\S+$/, "")) ?? (/avukat|hukuk/i.test(fullName) ? "avukat, hukuk" : null);
  const companyClaim = company && claimIn(company);
  return {
    ...(nameClaim && { fullName: "Yalnızca adı ve soyadı yazın, unvanın ayrı alanı var." }),
    ...(title && !/^(avukat|av\.?)$/i.test(title) && { title: "Bu sektörde unvan yalnızca “Avukat” olabilir. Akademik unvan, Avukat bilgileri bölümüne yazılır." }),
    ...(companyClaim && { company: claimMessage(companyClaim) }),
    ...(slug && !isNameSlug(slug, fullName) && { slug: "Bu sektörde adres yalnızca kişinin adından oluşabilir: ad-soyad" }),
  };
};
