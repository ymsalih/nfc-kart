/**
 * Reklam yasağı: avukat kendini öne çıkaramaz, müvekkil ve referans gösteremez (SPEC, bölüm 7.3).
 * Bulunan ilk ifadeyi döndürür.
 */
export function findClaim(text: string): string | null {
  return /(?<!\p{L})(?:uzman|en iyi(?!\p{L})|müvekkil|referans)/u.exec(text.toLocaleLowerCase("tr-TR"))?.[0] ?? null;
}

export const claimMessage = (claim: string) => `Reklam yasağı nedeniyle “${claim}” ifadesi yazılamaz.`;
