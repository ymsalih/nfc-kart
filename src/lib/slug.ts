/** Uygulamanın kendi adresleri. Yeni bir üst düzey rota eklenince buraya da eklenir (testi var). */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  "k", "kart", "panel", "yonetim", "giris", "cikis", "demo", "api", "davet", "kvkk", "gizlilik",
  "onizleme", "sifre", "iletisim", "hakkimizda", "destek", "siparis", "admin", "www",
]);

const LETTERS: Record<string, string> = { ı: "i", ğ: "g", ş: "s", ç: "c", ö: "o", ü: "u" };

/** "Şule Işıkoğlu" → "sule-isikoglu" */
export function slugify(text: string): string {
  return text
    .toLocaleLowerCase("tr-TR")
    .replace(/[ığşçöü]/g, (letter) => LETTERS[letter]!)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
}

/** Adres yalnızca kişinin adındaki kelimelerden mi oluşuyor? Sondaki ayırt edici sayı serbesttir. */
export function isNameSlug(slug: string, fullName: string): boolean {
  const words = slugify(fullName).split("-");
  return slug.replace(/-\d+$/, "").split("-").every((part) => words.includes(part));
}

export function isValidSlug(slug: string): boolean {
  return /^(?=.{2,60}$)[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && !RESERVED_SLUGS.has(slug);
}
