// Şifreli veritabanı yedeği. Ayrıntısı docs/YAYIN.md içinde.
//   pnpm canli:yedek                 yedekler/ klasörüne yeni dosya yazar
//   pnpm canli:yedek-kontrol <dosya> dosya açılıyor mu, içinde kaç kayıt var
//   pnpm canli:geri-yukle <dosya>    yalnızca boş veritabanına yazar
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
import { type Backup, BACKUP_TABLES, decodeBackup, encodeBackup, readBackup, writeBackup } from "./backup-data.mts";

const [command = "al", file] = process.argv.slice(2);
const { SUPABASE_DB_URL: dbUrl, BACKUP_PASSWORD: password } = process.env;

const summary = ({ tables }: Backup) =>
  BACKUP_TABLES.map((table) => `  ${table}: ${(JSON.parse(tables[table]) as unknown[]).length}`).join("\n");

async function withDatabase<T>(run: (client: pg.Client) => Promise<T>): Promise<T> {
  if (!dbUrl) throw new Error("SUPABASE_DB_URL boş (.env.canli).");
  const client = new pg.Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    return await run(client);
  } finally {
    await client.end();
  }
}

async function main() {
  if (!password || password.length < 12) throw new Error("BACKUP_PASSWORD boş ya da kısa (.env.canli). En az 12 karakter olmalı.");

  if (command === "al") {
    const backup = await withDatabase(readBackup);
    const encoded = encodeBackup(backup, password);
    decodeBackup(encoded, password);
    mkdirSync("yedekler", { recursive: true });
    const path = `yedekler/${backup.takenAt.slice(0, 19).replace(/[:T]/g, "-")}.yedek`;
    writeFileSync(path, encoded, { flag: "wx" });
    console.log(`${path} yazıldı (${Math.ceil(encoded.length / 1024)} KB).\n${summary(backup)}`);
    return;
  }

  if (!file) throw new Error("Yedek dosyasının yolunu yazın.");
  const backup = decodeBackup(readFileSync(file), password);
  if (command === "kontrol") {
    console.log(`Yedek sağlam, ${backup.takenAt} tarihli.\n${summary(backup)}`);
  } else if (command === "geri-yukle") {
    await withDatabase(async (client) => {
      await client.query("begin");
      const { rows } = await client.query("select 1 from public.profiles union all select 1 from public.cards union all select 1 from auth.users limit 1");
      if (rows.length) throw new Error("Bu veritabanı boş değil, hiçbir şey yazılmadı. Geri yükleme yalnızca yeni açılmış bir projeye yapılır.");
      await writeBackup(client, backup);
      await client.query("commit");
    });
    console.log(`Geri yüklendi.\n${summary(backup)}`);
  } else {
    throw new Error(`Bilinmeyen komut: ${command}`);
  }
}

try {
  await main();
} catch (error) {
  console.error(`HATA: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
