/** Veritabanındaki sınırla aynıdır. */
export const MAX_PHOTO_BYTES = 300 * 1024;

/** Sunucuya gelen dosyanın hatası. null: kaydedilebilir. Tarayıcı küçültüp JPEG'e çevirir, sunucu yine de denetler. */
export async function photoError(file: unknown): Promise<string | null> {
  if (!(file instanceof Blob) || !file.size) return "Bir fotoğraf seçin.";
  if (file.size > MAX_PHOTO_BYTES) return "Fotoğraf çok büyük. Başka bir fotoğraf deneyin.";
  const [a, b, c] = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  return a === 0xff && b === 0xd8 && c === 0xff ? null : "Bu dosya fotoğraf değil.";
}
