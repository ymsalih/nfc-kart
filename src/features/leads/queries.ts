import "server-only";
import type { EditableProfile } from "@/features/profiles/edit";

export const LEADS_PER_PAGE = 50;

/** Önce aranmamışlar, her grupta en yeni başta. Kart sahibinin kendi yetkisiyle okunur. */
export async function listLeads({ client, row }: EditableProfile, page: number) {
  const from = (page - 1) * LEADS_PER_PAGE;
  const { data, error } = await client
    .from("leads").select("id, name, phone, note, status, created_at")
    .eq("profile_id", row.id)
    .order("status", { ascending: false }).order("created_at", { ascending: false }).order("id")
    // Bir fazlası okunur: sonraki sayfa var mı?
    .range(from, from + LEADS_PER_PAGE);
  if (error) throw new Error(`Numaralar okunamadı: ${error.message}`);
  return { leads: data.slice(0, LEADS_PER_PAGE), hasMore: data.length > LEADS_PER_PAGE };
}
export type LeadRow = Awaited<ReturnType<typeof listLeads>>["leads"][number];

export async function countNewLeads({ client, row }: EditableProfile): Promise<number> {
  const { count, error } = await client
    .from("leads").select("id", { count: "exact", head: true }).eq("profile_id", row.id).eq("status", "new");
  if (error) throw new Error(`Numaralar sayılamadı: ${error.message}`);
  return count ?? 0;
}
