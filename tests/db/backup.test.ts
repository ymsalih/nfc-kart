import type { PoolClient } from "pg";
import { afterAll, beforeAll, expect, it } from "vitest";
import { type Backup, BACKUP_TABLES, decodeBackup, encodeBackup, readBackup, writeBackup } from "../../scripts/backup-data.mts";
import { cleanup, createOwner, db, must, type Owner, service, VALID_IBAN } from "./helpers";

let owner: Owner;
beforeAll(async () => {
  owner = await createOwner("yedek");
  must(await service.from("bank_accounts").insert({ profile_id: owner.profile.id, iban: VALID_IBAN, holder_name: "Yedek Kişi", created_by: owner.user.id }).select());
});
afterAll(async () => {
  await cleanup(owner);
  await db.end();
});

/** Yalnızca bu testin açtığı kayıtlar: deneme veritabanındaki başka hiçbir satıra dokunulmaz. */
function onlyOwn(backup: Backup): Backup {
  const ids = new Set([owner.user.id, owner.profile.id, owner.organization.id]);
  const own = BACKUP_TABLES.map((table) => {
    const rows = JSON.parse(backup.tables[table]) as Record<string, unknown>[];
    return [table, JSON.stringify(rows.filter((row) => [row.id, row.user_id, row.profile_id].some((id) => ids.has(String(id)))))];
  });
  return { ...backup, tables: Object.fromEntries(own) };
}

async function read(client: PoolClient) {
  const { rows } = await client.query(
    `select to_jsonb(u) - 'confirmed_at' as hesap, to_jsonb(p) as profil,
       (select jsonb_agg(to_jsonb(i)) from auth.identities i where i.user_id = u.id) as kimlik,
       (select jsonb_agg(to_jsonb(b)) from profile_blocks b where b.profile_id = p.id) as bloklar,
       (select jsonb_agg(to_jsonb(c)) from cards c where c.profile_id = p.id) as kartlar,
       (select jsonb_agg(to_jsonb(s)) from scans s where s.profile_id = p.id) as okutmalar,
       (select jsonb_agg(to_jsonb(l)) from leads l where l.profile_id = p.id) as numaralar,
       (select jsonb_agg(to_jsonb(a)) from bank_accounts a where a.profile_id = p.id) as ibanlar
     from profiles p join auth.users u on u.id = p.owner_id where p.id = $1`,
    [owner.profile.id],
  );
  return rows;
}

it("silinen kayıtlar yedekten aynen geri gelir (sonunda her şey geri alınır)", async () => {
  const client = await db.connect();
  try {
    const password = "yalnizca-test-icin";
    const file = encodeBackup(onlyOwn(await readBackup(client)), password);
    expect(file.includes(Buffer.from(VALID_IBAN))).toBe(false);
    expect(() => decodeBackup(file, "yanlis-sifre")).toThrow("şifre yanlış");

    const before = await read(client);
    expect(before).toHaveLength(1);
    expect(before[0].ibanlar).toHaveLength(1);

    await client.query("begin");
    for (const table of ["bank_accounts", "scans", "cards"]) await client.query(`delete from ${table} where profile_id = $1`, [owner.profile.id]);
    await client.query("delete from profiles where id = $1", [owner.profile.id]);
    await client.query("delete from organizations where id = $1", [owner.organization.id]);
    await client.query("delete from auth.users where id = $1", [owner.user.id]);
    expect(await read(client)).toHaveLength(0);

    await writeBackup(client, decodeBackup(file, password));
    expect(await read(client)).toEqual(before);
  } finally {
    await client.query("rollback");
    client.release();
  }
});

it("yeni eklenen tablo yedekte unutulmaz", async () => {
  const { rows } = await db.query<{ name: string }>(
    "select schemaname || '.' || tablename as name from pg_tables where schemaname in ('public', 'private')",
  );
  const listed = new Set<string>([...BACKUP_TABLES, "public.rate_limits"]);
  expect(rows.map((row) => row.name).filter((name) => !listed.has(name))).toEqual([]);
});
