// Yedeğin içeriği ve dosya biçimi. Komutlar scripts/backup.mts içindedir.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import type { ClientBase } from "pg";

/** Geri yüklerken de bu sırayla yazılır: önce bağlı olunan tablolar. Hız sınırı ve oturumlar yedeklenmez. */
export const BACKUP_TABLES = [
  "auth.users", "auth.identities", "private.credential_changes",
  "public.organizations", "public.profiles", "public.profile_blocks", "public.slug_history", "public.cv_files", "public.profile_photos",
  "public.cards", "public.scans", "public.leads", "public.bank_accounts",
] as const;
export type BackupTable = (typeof BACKUP_TABLES)[number];

/** Tablo adı → satırların JSON metni. Metin olarak taşınır ki sayılar ve tarihler hiç değişmesin. */
export type Backup = { takenAt: string; tables: Record<BackupTable, string> };

/** Bütün tabloları aynı ana göre okur, veritabanında hiçbir şeyi değiştirmez. */
export async function readBackup(client: ClientBase): Promise<Backup> {
  await client.query("begin isolation level repeatable read read only");
  try {
    const tables = {} as Backup["tables"];
    for (const table of BACKUP_TABLES) {
      const { rows } = await client.query<{ data: string }>(`select coalesce(json_agg(t), '[]')::text as data from ${table} t`);
      tables[table] = rows[0]!.data;
    }
    return { takenAt: new Date().toISOString(), tables };
  } finally {
    await client.query("rollback");
  }
}

/** Satırları olduğu gibi yazar. İşlemi (begin/commit) çağıran açar: ya hepsi yazılır ya hiçbiri. */
export async function writeBackup(client: ClientBase, { tables }: Backup) {
  // Kurallar kayıt alınırken zaten denetlendi. Açık kalsalar eski IBAN'lar reddedilir, tarihler değişirdi.
  await client.query("set local session_replication_role = replica");
  for (const table of BACKUP_TABLES) {
    const rows = JSON.parse(tables[table]) as object[];
    if (!rows.length) continue;
    const [schema, name] = table.split(".");
    // Supabase kendi tablolarına sütun ekleyebilir: iki tarafta da bulunan ve elle yazılabilenler alınır.
    const { rows: columns } = await client.query<{ column_name: string }>(
      "select column_name from information_schema.columns where table_schema = $1 and table_name = $2 and is_generated = 'NEVER'",
      [schema, name],
    );
    const list = columns.map((column) => column.column_name).filter((column) => column in rows[0]!).map((column) => `"${column}"`).join(", ");
    await client.query(
      `insert into ${table} (${list}) overriding system value select ${list} from json_populate_recordset(null::${table}, $1::json)`,
      [tables[table]],
    );
  }
  await client.query("select setval(pg_get_serial_sequence('public.scans', 'id'), greatest((select max(id) from public.scans), 1))");
}

const MAGIC = Buffer.from("NFCYEDEK1");
const deriveKey = (password: string, salt: Buffer) => scryptSync(password, salt, 32);

/** AES-256-GCM: şifre yanlışsa ya da dosya bozulmuşsa açılmaz. */
export function encodeBackup(backup: Backup, password: string): Buffer {
  const [salt, iv] = [randomBytes(16), randomBytes(12)];
  const cipher = createCipheriv("aes-256-gcm", deriveKey(password, salt), iv);
  const body = Buffer.concat([cipher.update(gzipSync(JSON.stringify(backup))), cipher.final()]);
  return Buffer.concat([MAGIC, salt, iv, cipher.getAuthTag(), body]);
}

export function decodeBackup(file: Buffer, password: string): Backup {
  if (!file.subarray(0, 9).equals(MAGIC)) throw new Error("Bu bir yedek dosyası değil.");
  const [salt, iv, tag, body] = [file.subarray(9, 25), file.subarray(25, 37), file.subarray(37, 53), file.subarray(53)];
  const decipher = createDecipheriv("aes-256-gcm", deriveKey(password, salt), iv);
  decipher.setAuthTag(tag);
  try {
    return JSON.parse(gunzipSync(Buffer.concat([decipher.update(body), decipher.final()])).toString()) as Backup;
  } catch {
    throw new Error("Yedek açılamadı: şifre yanlış ya da dosya bozuk.");
  }
}
