import "server-only";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";
import { searchPattern } from "@/lib/supabase/search";
import { createServiceClient } from "@/lib/supabase/service";

export const PROFILE_LIST_LIMIT = 200;

/** none: hesap yok, pending: davet edildi ama şifre belirlemedi. */
export type LoginState = "none" | "pending" | "ready";
const loginState = (metadata: Record<string, unknown> | undefined): LoginState =>
  !metadata ? "none" : metadata.has_password === true ? "ready" : "pending";

export async function listProfiles({ search }: { search: string }) {
  await requireAdmin();
  const supabase = createServiceClient();
  let query = supabase
    .from("profiles")
    .select("id, owner_id, full_name, slug, sector, is_published, organizations (name), cards (id), profile_blocks (flagged_terms)")
    .order("created_at", { ascending: false }).limit(PROFILE_LIST_LIMIT);
  const pattern = searchPattern(search);
  if (pattern) query = query.or(`full_name.ilike.${pattern},slug.ilike.%${slugify(search)}%`);

  const [{ data, error }, users] = await Promise.all([query, listUserMetadata()]);
  if (error) throw new Error(`Profiller okunamadı: ${error.message}`);
  return data.map(({ owner_id, cards, profile_blocks, organizations, ...profile }) => ({
    ...profile,
    organization: organizations?.name ?? null,
    cardCount: cards.length,
    flaggedTerms: profile_blocks.flatMap((block) => block.flagged_terms),
    login: owner_id ? loginState(users.get(owner_id) ?? {}) : "none" as const,
  }));
}

async function listUserMetadata() {
  const perPage = 1000;
  const users = new Map<string, Record<string, unknown>>();
  for (let page = 1; ; page++) {
    const { data, error } = await createServiceClient().auth.admin.listUsers({ page, perPage });
    if (error) throw new Error(`Hesaplar okunamadı: ${error.message}`);
    for (const user of data.users) users.set(user.id, user.user_metadata);
    if (data.users.length < perPage) return users;
  }
}

export async function getOwner(ownerId: string | null): Promise<{ email: string | null; login: LoginState }> {
  await requireAdmin();
  if (!ownerId) return { email: null, login: "none" };
  const { data, error } = await createServiceClient().auth.admin.getUserById(ownerId);
  if (error) throw new Error(`Hesap okunamadı: ${error.message}`);
  return { email: data.user.email ?? null, login: loginState(data.user.user_metadata) };
}

/** Kart bağlama formundaki öneriler. */
export async function listProfileOptions() {
  await requireAdmin();
  const { data, error } = await createServiceClient()
    .from("profiles").select("slug, full_name").order("full_name").limit(1000);
  if (error) throw new Error(`Profiller okunamadı: ${error.message}`);
  return data;
}
