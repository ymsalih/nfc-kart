import type { AnyBlockDefinition } from "./types";

/**
 * Veritabanından gelen veriyi güncel biçime çevirir ve doğrular.
 * Bozuk veri sayfayı çökertmez: null döner, blok atlanır, hata loglanır.
 */
export function readBlockData(
  definition: AnyBlockDefinition,
  raw: unknown,
  schemaVersion: number,
): { data: unknown } | null {
  try {
    const migrated =
      schemaVersion < definition.version && definition.migrate
        ? definition.migrate(raw, schemaVersion)
        : raw;
    const result = definition.schema.safeParse(migrated);
    if (result.success) return { data: result.data };
    // Verinin kendisi kişisel bilgi içerebilir, yalnızca hatalı alanların yolu yazılır.
    const paths = result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.code}`);
    console.error(`Bozuk blok verisi atlandı (${definition.type} v${schemaVersion})`, paths);
  } catch (error) {
    console.error(`Blok verisi dönüştürülemedi (${definition.type} v${schemaVersion})`, error);
  }
  return null;
}
