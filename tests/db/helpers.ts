import { randomBytes, randomInt } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import pg from "pg";
import { inject } from "vitest";
import type { Database } from "@/lib/supabase/database.types";
import { connectionOptions } from "./connection";

const env = inject("supabase");
const auth = { persistSession: false, autoRefreshToken: false };

export const VALID_IBAN = "TR330006100519786457841326"; // yayımlanmış örnek IBAN
export const OTHER_IBAN = "TR320010009999901234567890"; // yayımlanmış örnek IBAN

export const service = createClient<Database>(env.apiUrl, env.secretKey, { auth });
/** Kendi oturumunu taşıyan yeni bir ziyaretçi. */
export const newClient = () => createClient<Database>(env.apiUrl, env.publishableKey, { auth });
export const anon = newClient();
export const db = new pg.Pool({ ...connectionOptions(env.dbUrl), max: 3 });

export const unique = (prefix: string) => `${prefix}-${randomBytes(6).toString("hex")}`;

export function randomCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join("");
}

type Result = { data: unknown; error: { message: string } | null };

/** Hata varsa testi durdurur, yoksa veriyi döndürür. */
export function must<R extends Result>(result: R) {
  if (result.error) throw new Error(result.error.message);
  if (result.data === null || result.data === undefined) throw new Error("Veri dönmedi");
  return result.data as NonNullable<Extract<R, { error: null }>["data"]>;
}

export async function createOwner(label: string) {
  const email = `${unique(label)}@example.test`;
  const password = randomBytes(18).toString("base64url");
  const { user } = must(await service.auth.admin.createUser({ email, password, email_confirm: true }));

  const client = newClient();
  must(await client.auth.signInWithPassword({ email, password }));

  const organization = must(
    await service.from("organizations").insert({ name: `${label} ofisi` }).select().single(),
  );
  const profile = must(
    await service
      .from("profiles")
      .insert({
        owner_id: user.id,
        organization_id: organization.id,
        sector: "emlak",
        palette: "varsayilan",
        slug: unique(label),
        full_name: `${label} Kişi`,
      })
      .select()
      .single(),
  );
  const block = must(
    await service
      .from("profile_blocks")
      .insert({ profile_id: profile.id, type: "about", data: { text: label } })
      .select()
      .single(),
  );
  const card = must(
    await service
      .from("cards")
      .insert({ code: randomCode(), profile_id: profile.id, status: "active" })
      .select()
      .single(),
  );
  const scan = { card_id: card.id, profile_id: profile.id, source: "nfc", device: "ios", visitor_hash: "x" };
  const { error: scanError } = await service.from("scans").insert(scan);
  if (scanError) throw new Error(scanError.message);
  const lead = must(
    await service
      .from("leads")
      .insert({ profile_id: profile.id, name: "Ziyaretçi", phone: "+905321234567", notice_version: "test" })
      .select()
      .single(),
  );
  return { user, client, organization, profile, block, card, lead };
}

export type Owner = Awaited<ReturnType<typeof createOwner>>;

/** IBAN kaydı API'den silinemediği için temizlik doğrudan veritabanından yapılır. */
export async function cleanup(...owners: Owner[]) {
  const profiles = owners.map((o) => o.profile.id);
  const params = [profiles];
  await db.query("delete from public.bank_accounts where profile_id = any($1)", params);
  await db.query("delete from public.scans where profile_id = any($1)", params);
  await db.query("delete from public.cards where profile_id = any($1)", params);
  await db.query("delete from public.profiles where id = any($1)", params);
  await db.query("delete from public.organizations where id = any($1)", [owners.map((o) => o.organization.id)]);
  await db.query("delete from auth.users where id = any($1)", [owners.map((o) => o.user.id)]);
}
