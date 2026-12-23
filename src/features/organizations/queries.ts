import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/service";

export async function listOrganizations() {
  await requireAdmin();
  const { data, error } = await createServiceClient()
    .from("organizations").select("id, name, address, profiles (id)").order("name").limit(1000);
  if (error) throw new Error(`Organizasyonlar okunamadı: ${error.message}`);
  return data.map(({ profiles, ...organization }) => ({ ...organization, peopleCount: profiles.length }));
}

export async function getOrganization(id: string) {
  await requireAdmin();
  if (!/^[\da-f-]{36}$/i.test(id)) return null;
  const { data, error } = await createServiceClient()
    .from("organizations")
    .select("id, name, phone, address, maps_url, website, profiles (id, full_name, title, slug, is_published)")
    .eq("id", id)
    .order("full_name", { referencedTable: "profiles" })
    .maybeSingle();
  if (error) throw new Error(`Organizasyon okunamadı: ${error.message}`);
  return data;
}
