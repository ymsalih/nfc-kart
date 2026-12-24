/** Veritabanındaki sınırla aynıdır. next.config.ts içindeki bodySizeLimit bundan büyük olmalı. */
export const MAX_CV_BYTES = 3 * 1024 * 1024;

/** Formdan gelen dosyanın hatası. null: yüklenebilir. Tarayıcı göndermeden önce, sunucu yazmadan önce sorar. */
export async function cvError(file: unknown): Promise<string | null> {
  if (!(file instanceof File) || !file.size) return "Bir PDF dosyası seçin.";
  if (file.size > MAX_CV_BYTES) return "Dosya 3 MB'tan büyük. CV'yi küçültüp yeniden deneyin.";
  // Dosyanın adına değil içine bakılır: her PDF bu harflerle başlar.
  if ((await file.slice(0, 5).text()) !== "%PDF-") return "Bu dosya PDF değil. CV'yi PDF olarak kaydedip yeniden deneyin.";
  return null;
}
