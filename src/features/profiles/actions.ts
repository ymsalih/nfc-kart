"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { blockRegistry } from "@/blocks/registry";
import { type ActionResult, failure } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { fieldErrors, textValues } from "@/lib/fields";
import type { Database, Json } from "@/lib/supabase/database.types";
import { createServiceClient } from "@/lib/supabase/service";
import { findContentWarnings } from "@/sectors/content-warnings";
import { getSector } from "@/sectors/registry";
import type { CheckedProfile, SectorDefinition } from "@/sectors/types";
import { createProfiles } from "./create";
import { type EditableBlock, type EditableProfile, loadForEdit, missingBlockLabels } from "./edit";
import { profileTags } from "./queries";
import { detailsSchema, organizationIdField, slugField } from "./schema";

type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];

const SAVED: ActionResult = { ok: true, message: "Kaydedildi." };

async function open(profileId: string): Promise<EditableProfile> {
  const profile = await loadForEdit(profileId);
  if (!profile) throw new Error("Profil bulunamadı.");
  return profile;
}

/** Herkese açık sayfa ve açık yönetim ekranı yeni halini göstersin. */
function published({ row }: EditableProfile, ...otherSlugs: string[]) {
  for (const slug of [row.slug, ...otherSlugs]) updateTag(profileTags.slug(slug));
  updateTag(profileTags.profile(row.id));
  refresh();
}

async function updateProfile(profile: EditableProfile, values: ProfileUpdate) {
  const { error } = await profile.client.from("profiles").update(values).eq("id", profile.row.id);
  if (error) throw new Error(`Profil güncellenemedi: ${error.message}`);
  published(profile);
}

/** Sektörün kuralına uymayan alanlar, formdaki adlarıyla. */
function ruleErrors(sector: SectorDefinition, profile: CheckedProfile): Record<string, string> {
  const { fullName, ...others } = sector.checkProfile?.(profile) ?? {};
  return { ...(fullName && { full_name: fullName }), ...others };
}

const createSchema = z.object({
  sector: z.string().refine((id) => getSector(id), "Bir sektör seçin."),
  organization_id: organizationIdField,
  ...detailsSchema.pick({ full_name: true, title: true, phone: true, email: true }).shape,
});

export async function createProfile(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = createSchema.safeParse(textValues(formData));
  if (!parsed.success) return failure("Profil açılmadı, işaretli alanları düzeltin.", fieldErrors(parsed.error));
  const { sector: sectorId, ...details } = parsed.data;
  const sector = getSector(sectorId)!;
  const broken = ruleErrors(sector, { fullName: details.full_name, title: details.title, company: null });
  if (Object.keys(broken).length) return failure("Profil açılmadı, işaretli alanları düzeltin.", broken);
  // Türkiye'de iş telefonu çoğunlukla WhatsApp numarasıdır, sonra değiştirilebilir.
  const [id] = await createProfiles(sector, [{ ...details, whatsapp: details.phone }]);
  redirect(`/yonetim/profiller/${id}`);
}

export async function saveDetails(profileId: string, formData: FormData): Promise<ActionResult> {
  const profile = await open(profileId);
  const parsed = detailsSchema.safeParse(textValues(formData));
  if (!parsed.success) return failure("Kaydedilmedi, işaretli alanları düzeltin.", fieldErrors(parsed.error));
  const { full_name: fullName, title, company } = parsed.data;
  const broken = ruleErrors(profile.sector, { fullName, title, company });
  if (Object.keys(broken).length) return failure("Kaydedilmedi, işaretli alanları düzeltin.", broken);
  await updateProfile(profile, parsed.data);
  return SAVED;
}

export async function savePalette(profileId: string, palette: string): Promise<ActionResult> {
  const profile = await open(profileId);
  if (!profile.sector.palettes.some((option) => option.id === palette)) return failure("Böyle bir renk yok.");
  await updateProfile(profile, { palette });
  return SAVED;
}

/** Yayındaki sayfada zorunlu bilgi silinemez ya da kapatılamaz. Başka bölümü düzenlemeye engel olmaz. */
function removesRequired(profile: EditableProfile, blocks: EditableBlock[]): ActionResult | null {
  if (!profile.row.is_published) return null;
  const before = missingBlockLabels(profile, profile.blocks);
  const missing = missingBlockLabels(profile, blocks).filter((label) => !before.includes(label));
  return missing.length ? failure(`Bu bölüm yayındaki sayfada zorunlu: ${missing.join(", ")}.`) : null;
}

/** Yöneticinin göreceği işaret. Kart sahibi bu sütunu yazamaz, bu yüzden gizli anahtar kullanılır. */
async function flagBlock(profile: EditableProfile, type: string, terms: string[]) {
  const { error } = await createServiceClient()
    .from("profile_blocks").update({ flagged_terms: terms }).eq("profile_id", profile.row.id).eq("type", type);
  if (error) throw new Error(`Bölüm işaretlenemedi: ${error.message}`);
}

/** Yalnızca değişen alanlar yazılır: okunamayan eski veri, blok taşınınca silinmesin. */
async function changeBlock(profile: EditableProfile, type: string, change: Partial<EditableBlock>): Promise<ActionResult> {
  const blocks = profile.blocks.map((block) => (block.type === type ? { ...block, ...change } : block));
  const position = blocks.findIndex((block) => block.type === type);
  const block = blocks[position];
  if (!block) return failure("Bu bölüm bu sektörde yok.");
  const problem = removesRequired(profile, blocks);
  if (problem) return problem;

  const content = { data: block.data as object as Json & object, schema_version: block.schemaVersion };
  const table = profile.client.from("profile_blocks");
  const { error } = block.isStored
    ? await table
        .update({ is_visible: block.isVisible, ...("data" in change && content) })
        .eq("profile_id", profile.row.id).eq("type", type)
    : await table.insert({ profile_id: profile.row.id, type, position, is_visible: block.isVisible, ...content });
  if (error) throw new Error(`Bölüm kaydedilemedi: ${error.message}`);
  if (change.flaggedTerms) await flagBlock(profile, type, change.flaggedTerms);
  published(profile);
  return SAVED;
}

export async function saveBlock(profileId: string, type: string, input: unknown): Promise<ActionResult> {
  const profile = await open(profileId);
  const parsed = blockRegistry.get(type)?.schema.safeParse(input);
  if (!parsed?.success) return failure("Kaydedilmedi, alanları kontrol edin.");

  const warnings = findContentWarnings(profile.sector, parsed.data);
  const result = await changeBlock(profile, type, { data: parsed.data, flaggedTerms: warnings.terms });
  if (!result.ok || !warnings.terms.length) return result;
  return { ok: true, message: `Kaydedildi. Dikkat (${warnings.terms.join(", ")}): ${warnings.messages.join(" ")}` };
}

export async function setBlockVisible(profileId: string, type: string, isVisible: boolean): Promise<ActionResult> {
  return changeBlock(await open(profileId), type, { isVisible });
}

export async function moveBlock(profileId: string, type: string, direction: "up" | "down"): Promise<ActionResult> {
  const profile = await open(profileId);
  const order = profile.blocks.filter((block) => block.isStored).map((block) => block.type);
  const from = order.indexOf(type);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || !order[to]) return { ok: true };
  [order[from], order[to]] = [order[to], type];
  // Bütün sıra yazılır: iki sekmede aynı anda taşınsa da numaralar düzgün kalır.
  const results = await Promise.all(order.map((name, position) =>
    profile.client.from("profile_blocks").update({ position }).eq("profile_id", profile.row.id).eq("type", name)));
  const failed = results.find((result) => result.error);
  if (failed?.error) throw new Error(`Sıra kaydedilemedi: ${failed.error.message}`);
  published(profile);
  return { ok: true };
}

// Buradan aşağısı yalnızca yönetimde ----------------------------------------------

export async function setPublished(profileId: string, isPublished: boolean): Promise<ActionResult> {
  await requireAdmin();
  const profile = await open(profileId);
  const missing = isPublished ? missingBlockLabels(profile, profile.blocks) : [];
  if (missing.length) return failure(`Yayına almak için önce doldurun: ${missing.join(", ")}.`);
  if (isPublished) {
    // Toplu aktarım ve ofis adı formlardan geçmez, son denetim burasıdır.
    const { full_name: fullName, title, company, slug } = profile.row;
    const broken = Object.values(ruleErrors(profile.sector, { fullName, title, company: company || (profile.organization?.name ?? null), slug }));
    if (broken.length) return failure(broken.join(" "));
  }
  await updateProfile(profile, { is_published: isPublished });
  return { ok: true };
}

const placementSchema = z.object({ slug: slugField, organization_id: organizationIdField });

export async function savePlacement(profileId: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const profile = await open(profileId);
  const parsed = placementSchema.safeParse(textValues(formData));
  if (!parsed.success) return failure("Kaydedilmedi, işaretli alanları düzeltin.", fieldErrors(parsed.error));
  const { full_name: fullName, title, company } = profile.row;
  const { slug } = ruleErrors(profile.sector, { fullName, title, company, slug: parsed.data.slug });
  if (slug) return failure("Kaydedilmedi.", { slug });
  const { error } = await createServiceClient().from("profiles").update(parsed.data).eq("id", profile.row.id);
  // Başkasının şu anki ya da eski adresi (guard_slug tetikleyicisi).
  if (error?.code === "23505") return failure("Kaydedilmedi.", { slug: "Bu adres dolu, başka bir adres yazın." });
  if (error) throw new Error(`Profil güncellenemedi: ${error.message}`);
  published(profile, parsed.data.slug);
  return SAVED;
}
