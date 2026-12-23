import type { SectorDefinition } from "./types";

/** Veri içindeki bütün metinler, iç içe olanlar dahil. */
const texts = (value: unknown): string[] =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(texts) : [];

/** Sektörün sakıncalı bulduğu ifadeler. Kaydı engellemez, uyarı gösterir ve yöneticiye işaretler. */
export function findContentWarnings(sector: Pick<SectorDefinition, "contentWarnings">, data: unknown) {
  const text = texts(data).join("\n").toLocaleLowerCase("tr-TR");
  const matches = (sector.contentWarnings ?? []).flatMap(({ terms, message }) => {
    const found = terms.filter((term) => text.includes(term.toLocaleLowerCase("tr-TR")));
    return found.length ? [{ found, message }] : [];
  });
  return { terms: matches.flatMap((match) => match.found), messages: matches.map((match) => match.message) };
}
