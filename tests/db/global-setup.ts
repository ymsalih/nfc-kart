import { existsSync } from "node:fs";
import pg from "pg";
import type { TestProject } from "vitest/node";

export type TestSupabase = {
  apiUrl: string;
  dbUrl: string;
  publishableKey: string;
  secretKey: string;
};

declare module "vitest" {
  export interface ProvidedContext {
    supabase: TestSupabase;
  }
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} boş. .env.local dosyasını doldurun (.env.example dosyasına bakın).`);
  return value;
}

/**
 * Testler veri yazar ve siler. Yalnızca elle işaretlenmiş deneme veritabanında çalışırlar.
 * İşaret migration'larda yoktur, canlı veritabanına asla konmaz:
 *   comment on schema private is 'deneme';
 */
async function assertTestDatabase(dbUrl: string) {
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

export default async function setup(project: TestProject) {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const supabase: TestSupabase = {
    apiUrl: required("NEXT_PUBLIC_SUPABASE_URL"),
    dbUrl: required("SUPABASE_DB_URL"),
    publishableKey: required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    secretKey: required("SUPABASE_SECRET_KEY"),
  };
  await assertTestDatabase(supabase.dbUrl);
  project.provide("supabase", supabase);
}
