import { randomBytes } from "node:crypto";
import { type BrowserContext, type Page, test as base } from "@playwright/test";
import { createClient, type User } from "@supabase/supabase-js";
import pg from "pg";
import { generateCardCode } from "@/lib/card-code";
import { assertTestDatabase, connectionOptions } from "../db/connection";

export interface SeededProfile {
  id: string;
  slug: string;
}

interface Account {
  user: User;
  password: string;
}

interface WorkerSeed {
  pool: pg.Pool;
  accounts: { create: (role?: "admin") => Promise<Account> };
  adminState: Awaited<ReturnType<BrowserContext["storageState"]>>;
}

interface Seed {
  /** Yönetici olarak girilmiş sayfa. */
  adminPage: Page;
  db: pg.Pool;
  /** Deneme veritabanında profil açar, test bitince siler. */
  createProfile: (options?: { published?: boolean; sector?: string; blocks?: [type: string, data: object][] }) => Promise<SeededProfile>;
  /** Kart açar ve kodunu döndürür. null: hiçbir profile bağlı değil. */
  createCard: (profileId: string | null) => Promise<string>;
}

export const test = base.extend<Seed, WorkerSeed>({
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
  accounts: [
    async ({ pool }, provide) => {
      const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
      const { auth } = createClient(url!, key!, { auth: { persistSession: false, autoRefreshToken: false } });
      const ids: string[] = [];
      await provide({
        create: async (role) => {
          const password = randomBytes(18).toString("base64url");
          const { data, error } = await auth.admin.createUser({
            email: `e2e-${randomBytes(6).toString("hex")}@example.test`, password, email_confirm: true,
            // Kullanıcının kendi değiştirebildiği alandaki rol hiçbir yetki vermemeli.
            user_metadata: { role: "admin" }, app_metadata: role ? { role } : {},
          });
          if (error) throw error;
          ids.push(data.user.id);
          return { user: data.user, password };
        },
      });
      await pool.query("delete from auth.users where id = any($1)", [ids]);
    },
    { scope: "worker" },
  ],
  adminState: [
    async ({ accounts, browser, pool }, provide) => {
      const { user, password } = await accounts.create("admin");
      await pool.query("delete from rate_limits where key like 'login:%' or key like 'reset:%'");
      const page = await browser.newPage({ baseURL: "http://localhost:3100" });
      await signIn(page, user.email!, password);
      await page.waitForURL("**/yonetim/profiller");
      await provide(await page.context().storageState());
      await page.context().close();
    },
    { scope: "worker" },
  ],
  adminPage: async ({ adminState, browser, contextOptions }, provide) => {
    const context = await browser.newContext({ ...contextOptions, storageState: adminState });
    await provide(await context.newPage());
    await context.close();
  },
  db: async ({ pool }, provide) => provide(pool),
  createProfile: async ({ pool }, provide) => {
    const created: { id: string; organization: string }[] = [];
    await provide(async ({ published = true, sector = "emlak", blocks = [] } = {}) => {
      const slug = `e2e-${randomBytes(6).toString("hex")}`;
      const { rows: [organization] } = await pool.query<{ id: string }>(
        `insert into organizations (name, address) values ('Çınar Ofis', 'Örnek Sokak No: 1') returning id`,
      );
      const { rows: [profile] } = await pool.query<{ id: string }>(
        `insert into profiles (organization_id, sector, slug, palette, full_name, title, phone, whatsapp, is_published)
         values ($1, $4, $2, 'zeytin', 'Şule Işıkoğlu', 'Danışman', '+905000000001', '+905000000002', $3) returning id`,
        [organization!.id, slug, published, sector],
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
      await pool.query("delete from bank_accounts where profile_id = $1", [id]);
      await pool.query("delete from profiles where id = $1", [id]);
      await pool.query("delete from organizations where id = $1", [organization]);
      await pool.query("delete from rate_limits where key like $1", [`lead:${id}%`]);
      await pool.query("delete from rate_limits where key like $1 or key like 'iban-visitor:%'", [`iban:${id}%`]);
      await pool.query("delete from rate_limits where key like $1", [`cv:${id}%`]);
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
    await deleteCards(pool, "code", codes);
  },
});

/** Okutma, sayfa açıldıktan sonra kaydedilir. Kartlar kilitlenir ki silinirken araya yeni kayıt girmesin. */
export async function deleteCards(pool: pg.Pool, column: "code" | "batch", values: string[]) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const { rows } = await client.query<{ id: string }>(`select id from cards where ${column} = any($1) for update`, [values]);
    const ids = rows.map((row) => row.id);
    await client.query("delete from scans where card_id = any($1)", [ids]);
    await client.query("delete from cards where id = any($1)", [ids]);
    await client.query("commit");
    for (const id of ids) await client.query("delete from rate_limits where key like $1", [`scan:${id}:%`]);
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/giris");
  await page.getByLabel("E-posta").fill(email);
  await page.getByLabel("Şifre", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Giriş yap" }).click();
}

type Seeds = Parameters<Parameters<typeof test>[2]>[0];

/** Kart sahibi olarak girilmiş sayfa ve o kişinin profili. */
export async function openAsOwner({ page, accounts, createProfile, db }: Pick<Seeds, "page" | "accounts" | "createProfile" | "db">, options?: Parameters<Seeds["createProfile"]>[0]) {
  const { user, password } = await accounts.create();
  const profile = await createProfile(options);
  await db.query("update profiles set owner_id = $1 where id = $2", [user.id, profile.id]);
  await signIn(page, user.email!, password);
  // Yalnızca IBAN kartının sahibi doğrudan IBAN ekranına düşer.
  await page.waitForURL(/\/panel(\/iban)?$/);
  return { ...profile, user, password };
}

/** Panel menüsündeki link. */
export const menu = (page: Page, name: string) => page.getByRole("navigation", { name: "Panel" }).getByRole("link", { name });

export { expect } from "@playwright/test";
