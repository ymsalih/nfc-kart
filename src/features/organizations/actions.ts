"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createProfiles } from "@/features/profiles/create";
import { profileTags } from "@/features/profiles/queries";
import { type ActionResult, failure } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { fieldErrors, nameField, optionalText, phoneField, textValues, urlField } from "@/lib/fields";
import { createServiceClient } from "@/lib/supabase/service";
import { getSector } from "@/sectors/registry";
import { parsePeopleCsv, type PeopleCsv } from "./people-csv";

const organizationSchema = z.object({
  name: nameField(120), phone: phoneField, address: optionalText(300), maps_url: urlField, website: urlField,
});

export async function createOrganization(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = organizationSchema.safeParse(textValues(formData));
  if (!parsed.success) return failure("Kaydedilmedi, işaretli alanları düzeltin.", fieldErrors(parsed.error));
  const { data, error } = await createServiceClient().from("organizations").insert(parsed.data).select("id").single();
  if (error) throw new Error(`Organizasyon açılamadı: ${error.message}`);
  redirect(`/yonetim/organizasyonlar/${data.id}`);
}

export async function saveOrganization(id: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = organizationSchema.safeParse(textValues(formData));
  if (!parsed.success) return failure("Kaydedilmedi, işaretli alanları düzeltin.", fieldErrors(parsed.error));
  const { error } = await createServiceClient().from("organizations").update(parsed.data).eq("id", z.uuid().parse(id));
  if (error) throw new Error(`Organizasyon güncellenemedi: ${error.message}`);
  updateTag(profileTags.organization(id));
  refresh();
  return { ok: true, message: "Kaydedildi." };
}

const csvText = z.string().max(500_000);

async function readPeople(organizationId: string, text: string): Promise<PeopleCsv> {
  const { data, error } = await createServiceClient()
    .from("profiles").select("phone, email").eq("organization_id", z.uuid().parse(organizationId));
  if (error) throw new Error(`Kişiler okunamadı: ${error.message}`);
  return parsePeopleCsv(csvText.parse(text), {
    phones: new Set(data.flatMap((person) => person.phone ?? [])),
    emails: new Set(data.flatMap((person) => person.email ?? [])),
  });
}

/** Hiçbir şey kaydetmez, yalnızca satırları ve hatalarını döndürür. */
export async function previewPeople(organizationId: string, text: string): Promise<PeopleCsv> {
  await requireAdmin();
  return readPeople(organizationId, text);
}

/** Dosya yeniden denetlenir. Hatalı satırlar atlanır. */
export async function importPeople(organizationId: string, sectorId: string, text: string): Promise<ActionResult> {
  await requireAdmin();
  const sector = getSector(sectorId);
  if (!sector) return failure("Bir sektör seçin.");
  const result = await readPeople(organizationId, text);
  if (!result.ok) return failure(result.message);
  const people = result.rows.flatMap((row) => row.person ?? []);
  if (!people.length) return failure("Eklenecek kişi yok.");

  await createProfiles(sector, people.map((person) => ({
    organization_id: organizationId, full_name: person.fullName, title: person.title,
    phone: person.phone, whatsapp: person.phone, email: person.email,
  })));
  refresh();
  return { ok: true, message: `${people.length} kişi eklendi. Sayfaları henüz yayında değil.` };
}
