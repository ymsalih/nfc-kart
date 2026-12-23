import { randomInt } from "node:crypto";

/** Karışan karakterler yok: 0/O, 1/I/L. Veritabanındaki kısıtla aynıdır. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const LENGTH = 8;
const CODE = new RegExp(`^[${ALPHABET}]{${LENGTH}}$`);

/** Kriptografik rastgele: bir koddan diğerleri tahmin edilemez. */
export function generateCardCode(): string {
  return Array.from({ length: LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

/** Elle yazılmış küçük harfli kodu da kabul eder. Biçim yanlışsa null. */
export function parseCardCode(input: string): string | null {
  const code = input.trim().toUpperCase();
  return CODE.test(code) ? code : null;
}

/** Karta kalıcı olarak yazılan adresler. Biçimleri asla değiştirilemez (SPEC, bölüm 2). */
export function cardLinks(siteUrl: string, code: string) {
  const nfc = `${siteUrl}/k/${code}`;
  return { nfc, qr: `${nfc}?s=q` };
}
