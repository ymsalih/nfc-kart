import { randomBytes } from "node:crypto";
import { test as base } from "@playwright/test";
import pg from "pg";
import { generateCardCode } from "@/lib/card-code";
import { assertTestDatabase, connectionOptions } from "../db/connection";

export interface SeededProfile {
  id: string;
  slug: string;
}

interface Seed {
  db: pg.Pool;
  /** Deneme veritabanında profil açar, test bitince siler. */
  createProfile: (options?: { published?: boolean; blocks?: [type: string, data: object][] }) => Promise<SeededProfile>;
  /** Kart açar ve kodunu döndürür. null: hiçbir profile bağlı değil. */
  createCard: (profileId: string | null) => Promise<string>;
}

export const test = base.extend<Seed, { pool: pg.Pool }>({
  pool: [
    async ({}, provide) => {
      const url = process.env.SUPABASE_DB_URL;
      if (!url) throw new Error("SUPABASE_DB_URL boş (.env.example).");
      await assertTestDatabase(url);
      const pool = new pg.Pool({ ...connectionOptions(url), max: 1 });
      await provide(pool);
      await pool.end();
    },
    { scope: "worker" },
  ],
  db: async ({ pool }, provide) => provide(pool),
  createProfile: async ({ pool }, provide) => {
    const created: { id: string; organization: string }[] = [];
    await provide(async ({ published = true, blocks = [] } = {}) => {
      const slug = `e2e-${randomBytes(6).toString("hex")}`;
      const { rows: [organization] } = await pool.query<{ id: string }>(
        `insert into organizations (name, address) values ('Çınar Ofis', 'Örnek Sokak No: 1') returning id`,
      );
      const { rows: [profile] } = await pool.query<{ id: string }>(
        `insert into profiles (organization_id, sector, slug, palette, full_name, title, phone, whatsapp, is_published)
         values ($1, 'emlak', $2, 'zeytin', 'Şule Işıkoğlu', 'Danışman', '+905000000001', '+905000000002', $3) returning id`,
        [organization!.id, slug, published],
      );
      created.push({ id: profile!.id, organization: organization!.id });
      for (const [position, [type, data]] of blocks.entries()) {
        await pool.query(
          "insert into profile_blocks (profile_id, type, position, data) values ($1, $2, $3, $4)",
          [profile!.id, type, position, data],
        );
      }
      return { id: profile!.id, slug };
    });
    for (const { id, organization } of created) {
      await pool.query("delete from profiles where id = $1", [id]);
      await pool.query("delete from organizations where id = $1", [organization]);
      await pool.query("delete from rate_limits where key like $1", [`lead:${id}%`]);
    }
  },
  // createProfile'a bağlı: kart bağlıyken profil silinemez, önce kartlar temizlenir.
  createCard: async ({ pool, createProfile }, provide) => {
    void createProfile;
    const codes: string[] = [];
    await provide(async (profileId) => {
      const code = generateCardCode();
      await pool.query("insert into cards (code, profile_id, status) values ($1, $2, $3)", [
        code, profileId, profileId ? "active" : "unassigned",
      ]);
      codes.push(code);
      return code;
    });
    const { rows } = await pool.query<{ id: string }>("select id from cards where code = any($1)", [codes]);
    for (const { id } of rows) {
      await pool.query("delete from scans where card_id = $1", [id]);
      await pool.query("delete from cards where id = $1", [id]);
      await pool.query("delete from rate_limits where key like $1", [`scan:${id}:%`]);
    }
  },
});

export { expect } from "@playwright/test";
