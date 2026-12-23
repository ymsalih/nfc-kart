/** Boşluk ve küçük harf temizlenir: "tr33 0006 …" → "TR330006…" */
export const normalizeIban = (input: string) => input.replace(/[\s\-.]/g, "").toLocaleUpperCase("en-US");

/** TR + 24 rakam ve mod-97 kontrolü. */
export function isValidIban(iban: string): boolean {
  if (!/^TR\d{24}$/.test(iban)) return false;
  // İlk 4 karakter sona alınır, T=29 R=27 yazılır. Sayı uzun olduğu için kalan hane hane hesaplanır.
  const digits = `${iban.slice(4)}2927${iban.slice(2, 4)}`;
  return [...digits].reduce((rest, digit) => (rest * 10 + Number(digit)) % 97, 0) === 1;
}

/** "TR33 0006 1005 …" */
export const formatIban = (iban: string) => iban.replace(/(.{4})(?=.)/g, "$1 ");
