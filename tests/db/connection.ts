import pg from "pg";

/**
 * Testler veri yazar ve siler. Yalnızca elle işaretlenmiş deneme veritabanında çalışırlar.
 * İşaret migration'larda yoktur, canlı veritabanına asla konmaz:
 *   comment on schema private is 'deneme';
 */
export async function assertTestDatabase(dbUrl: string) {
  const client = new pg.Client(connectionOptions(dbUrl));
  await client.connect();
  try {
    const { rows } = await client.query<{ mark: string | null }>(
      "select obj_description(to_regnamespace('private'), 'pg_namespace') as mark",
    );
    if (rows[0]?.mark !== "deneme") {
      throw new Error("Bu veritabanı deneme olarak işaretli değil, testler çalıştırılmadı.");
    }
  } finally {
    await client.end();
  }
}

/** Uzak bağlantı şifrelenir. Supabase kendi kök sertifikasını kullandığı için sertifika doğrulanmaz. */
export function connectionOptions(dbUrl: string): pg.ClientConfig {
  const isLocal = ["127.0.0.1", "localhost"].includes(new URL(dbUrl).hostname);
  return { connectionString: dbUrl, ssl: isLocal ? false : { rejectUnauthorized: false } };
}
