// Yönetici paneli (Faz 4) gelene kadar kart üretme ve bağlama aracı: `pnpm kart`
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { getSiteUrl } from "../src/config/site-url.ts";
import { cardLinks, generateCardCode, parseCardCode } from "../src/lib/card-code.ts";
import { parsePhone } from "../src/lib/phone.ts";
import { isValidSlug, slugify } from "../src/lib/slug.ts";
import type { Database } from "../src/lib/supabase/database.types.ts";

const HELP = `Kullanım:
  pnpm kart uret <adet> [--parti "Ad"]      Bağlı olmayan yeni kart kodları üretir
  pnpm kart bagla <KOD> <adres>             Kartı profile bağlar ve açar
  pnpm kart bagla <KOD> <adres> --aktar     Başka profile bağlı kartı aktarır
  pnpm kart ayir <KOD>                      Kartın profil bağını kaldırır
  pnpm kart kapat <KOD>                     Kartı kapatır, bağı saklar
  pnpm kart ac <KOD>                        Kapalı kartı yeniden açar
  pnpm kart yazildi <KOD>                   Kartı "çipe yazıldı" diye işaretler
  pnpm kart liste [--parti "Ad"]            Son 50 kartı gösterir
  pnpm kart profil "Ad Soyad" <telefon> [--sektor emlak]
                                            Yayında bir deneme profili açar`;

/** Kullanıcıya gösterilecek hata. Yığın izi yazılmaz. */
class UserError extends Error {}

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

function connect() {
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (!url || !key) throw new UserError("Supabase adresi veya gizli anahtar boş (.env.local).");
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
const db = connect();

function ok<T>({ data, error }: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (error) throw new UserError(`Veritabanı hatası: ${error.message}`);
  if (data === null || data === undefined) throw new UserError("Kayıt bulunamadı.");
  return data;
}

function readCode(input: string | undefined): string {
  const code = parseCardCode(input ?? "");
  if (!code) throw new UserError(`Kart kodu hatalı: ${input ?? "(boş)"}`);
  return code;
}

async function readCard(input: string | undefined) {
  const code = readCode(input);
  const { data, error } = await db
    .from("cards").select("code, status, profile_id, profiles (slug)").eq("code", code).maybeSingle();
  if (error) throw new UserError(`Veritabanı hatası: ${error.message}`);
  if (!data) throw new UserError(`Kart bulunamadı: ${code}`);
  return data;
}

async function updateCard(code: string, values: Database["public"]["Tables"]["cards"]["Update"]) {
  ok(await db.from("cards").update(values).eq("code", code).select("code").single());
}

function printLinks(codes: string[]) {
  const siteUrl = getSiteUrl();
  for (const code of codes) {
    const { nfc, qr } = cardLinks(siteUrl, code);
    console.log(`${code}\n  NFC: ${nfc}\n  QR:  ${qr}`);
  }
  if (!siteUrl.startsWith("https://")) {
    console.log(
      "\nDİKKAT: Site adresi bu bilgisayarı gösteriyor. Bu linkleri yalnızca deneme kartına yazın," +
        " satılacak karta yazmayın.",
    );
  }
}

type Command = (args: string[], options: { parti?: string; sektor: string; aktar: boolean }) => Promise<void>;

const commands: Record<string, Command> = {
  async uret([amount], { parti }) {
    const count = Number(amount);
    if (!Number.isInteger(count) || count < 1 || count > 500) throw new UserError("Adet 1 ile 500 arasında olmalı.");
    const codes = new Set<string>();
    while (codes.size < count) codes.add(generateCardCode());
    ok(await db.from("cards").insert([...codes].map((code) => ({ code, batch: parti ?? null }))).select("code"));
    printLinks([...codes]);
  },

  async bagla([code, slug = ""], { aktar }) {
    const card = await readCard(code);
    const { data: profile, error } = await db
      .from("profiles").select("id, slug, full_name, is_published").eq("slug", slug).maybeSingle();
    if (error) throw new UserError(`Veritabanı hatası: ${error.message}`);
    if (!profile) throw new UserError(`Profil bulunamadı: ${slug || "(boş)"}`);
    if (card.status === "disabled") throw new UserError(`Kart kapalı. Önce: pnpm kart ac ${card.code}`);
    if (card.profile_id && card.profile_id !== profile.id && !aktar) {
      throw new UserError(`Kart zaten "${card.profiles?.slug}" profiline bağlı. Aktarmak için sona --aktar ekleyin.`);
    }
    await updateCard(card.code, { profile_id: profile.id, status: "active" });
    console.log(`${card.code} artık ${profile.full_name} (/${profile.slug}) profilini açıyor.`);
    if (!profile.is_published) console.log("DİKKAT: Profil yayında değil, kart şimdilik kullanılamıyor görünür.");
    printLinks([card.code]);
  },

  async ayir([code]) {
    const card = await readCard(code);
    await updateCard(card.code, { profile_id: null, status: "unassigned" });
    console.log(`${card.code} hiçbir profile bağlı değil.`);
  },

  async kapat([code]) {
    const card = await readCard(code);
    await updateCard(card.code, { status: "disabled" });
    console.log(`${card.code} kapatıldı.`);
  },

  async ac([code]) {
    const card = await readCard(code);
    await updateCard(card.code, { status: card.profile_id ? "active" : "unassigned" });
    console.log(card.profile_id ? `${card.code} açıldı: /${card.profiles?.slug}` : `${card.code} açıldı, profile bağlı değil.`);
  },

  async yazildi([code]) {
    const card = await readCard(code);
    await updateCard(card.code, { written_at: new Date().toISOString() });
    console.log(`${card.code} çipe yazıldı olarak işaretlendi.`);
  },

  async liste(_args, { parti }) {
    let query = db
      .from("cards").select("code, status, batch, written_at, profiles (slug)")
      .order("created_at", { ascending: false }).limit(50);
    if (parti) query = query.eq("batch", parti);
    const cards = ok(await query);
    if (cards.length === 0) return console.log("Kart yok.");
    const status = { unassigned: "bağlı değil", active: "açık", disabled: "kapalı" } as Record<string, string>;
    console.table(cards.map((card) => ({
      kod: card.code,
      durum: status[card.status],
      profil: card.profiles?.slug ?? "",
      parti: card.batch ?? "",
      "çipe yazıldı": card.written_at ? "evet" : "hayır",
    })));
  },

  async profil([name = "", phoneInput = ""], { sektor }) {
    const phone = parsePhone(phoneInput);
    const slug = slugify(name);
    if (!phone) throw new UserError("Telefonu 05xx xxx xx xx biçiminde yazın.");
    if (!isValidSlug(slug)) throw new UserError("Bu addan adres üretilemedi, ad ve soyadı birlikte yazın.");
    if (!/^[a-z-]+$/.test(sektor) || !existsSync(`src/sectors/${sektor}/index.ts`)) {
      throw new UserError(`Böyle bir sektör yok: ${sektor}`);
    }
    const { data: profile, error } = await db
      .from("profiles")
      .insert({ full_name: name.trim(), slug, sector: sektor, palette: "varsayilan", phone, whatsapp: phone, is_published: true })
      .select("id").single();
    if (error?.code === "23505") throw new UserError(`"${slug}" adresi dolu, başka bir ad yazın.`);
    if (error) throw new UserError(`Veritabanı hatası: ${error.message}`);
    ok(await db.from("profile_blocks").insert({ profile_id: profile.id, type: "lead_form", position: 0, data: {} }).select("id"));
    console.log(`Profil açıldı: ${getSiteUrl()}/${slug}\nKart bağlamak için: pnpm kart bagla <KOD> ${slug}`);
  },
};

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      parti: { type: "string" },
      sektor: { type: "string", default: "emlak" },
      aktar: { type: "boolean", default: false },
    },
  });
  const [name = "", ...args] = positionals;
  const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
  if (command) await command(args, values);
  else {
    console.log(HELP);
    if (name) process.exitCode = 1;
  }
} catch (error) {
  // parseArgs hataları TypeError'dır, onlar da yalnızca mesaj olarak gösterilir.
  if (!(error instanceof UserError || error instanceof TypeError)) throw error;
  console.error(`HATA: ${error.message}`);
  process.exitCode = 1;
}
