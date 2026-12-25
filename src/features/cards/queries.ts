import "server-only";
import { requireAdmin } from "@/lib/auth";
import { parseCardCode } from "@/lib/card-code";
import { searchPattern } from "@/lib/supabase/search";
import { createServiceClient } from "@/lib/supabase/service";
import { slugify } from "@/lib/slug";

export const CARD_LIST_LIMIT = 500;
export const CARD_STATUS_LABELS = { unassigned: "Boş", active: "Açık", disabled: "Kapalı" } as const;
export type CardStatus = keyof typeof CARD_STATUS_LABELS;
export const isCardStatus = (value: unknown): value is CardStatus =>
  typeof value === "string" && Object.hasOwn(CARD_STATUS_LABELS, value);

const COLUMNS = "id, code, status, batch, note, written_at, created_at, profile_id, profiles (id, full_name, slug, sector, is_published)";

export async function listCards({ search, status }: { search: string; status: CardStatus | null }) {
  await requireAdmin();
  const supabase = createServiceClient();
  let query = supabase
    .from("cards").select(COLUMNS)
    .order("created_at", { ascending: false }).order("code").limit(CARD_LIST_LIMIT);
  if (status) query = query.eq("status", status);

  const pattern = searchPattern(search);
  if (pattern) {
    const { data: profiles, error } = await supabase
      .from("profiles").select("id")
      .or(`full_name.ilike.${pattern},slug.ilike.%${slugify(search)}%`).limit(100);
    if (error) throw new Error(`Profiller aranamadı: ${error.message}`);
    query = query.or(
      `code.ilike.${pattern},batch.ilike.${pattern},profile_id.in.(${profiles.map((profile) => profile.id).join(",")})`,
    );
  }
  const { data, error } = await query;
  if (error) throw new Error(`Kartlar okunamadı: ${error.message}`);
  return data;
}
export type CardRow = Awaited<ReturnType<typeof listCards>>[number];

export async function getCard(input: string) {
  await requireAdmin();
  const code = parseCardCode(input);
  if (!code) return null;
  const { data, error } = await createServiceClient().from("cards").select(COLUMNS).eq("code", code).maybeSingle();
  if (error) throw new Error(`Kart okunamadı: ${error.message}`);
  return data;
}

/** Kart tasarımına girenler. null: kart yok ya da bir profile bağlı değil. */
export async function getCardForPrint(input: string) {
  await requireAdmin();
  const code = parseCardCode(input);
  if (!code) return null;
  const { data, error } = await createServiceClient()
    .from("cards").select("code, profiles (full_name, title, sector, palette)").eq("code", code).maybeSingle();
  if (error) throw new Error(`Kart okunamadı: ${error.message}`);
  return data?.profiles ? { code: data.code, profile: data.profiles } : null;
}

export async function listProfileCards(profileId: string) {
  await requireAdmin();
  const { data, error } = await createServiceClient()
    .from("cards").select("id, code, status, written_at").eq("profile_id", profileId).order("created_at");
  if (error) throw new Error(`Kartlar okunamadı: ${error.message}`);
  return data;
}

export async function getCardsForPrint(codes: string[]) {
  await requireAdmin();
  const { data, error } = await createServiceClient()
    .from("cards").select("code, profiles (full_name, sector)").in("code", codes).order("code");
  if (error) throw new Error(`Kartlar okunamadı: ${error.message}`);
  return data.map((card) => ({ code: card.code, name: card.profiles?.full_name ?? "", sector: card.profiles?.sector ?? null }));
}
