"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { type ActionResult, failure } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { generateCardCode, parseCardCode } from "@/lib/card-code";
import { fieldErrors, optionalText, textValues } from "@/lib/fields";
import type { Database } from "@/lib/supabase/database.types";
import { createServiceClient } from "@/lib/supabase/service";

type CardUpdate = Database["public"]["Tables"]["cards"]["Update"];

const CHANGED_MEANWHILE = "Kart bu sırada değişmiş. Sayfayı yenileyip yeniden deneyin.";

async function updateCard(id: string, values: CardUpdate, expected: { profile_id?: string | null } = {}): Promise<ActionResult> {
  let query = createServiceClient().from("cards").update(values).eq("id", z.uuid().parse(id));
  // Aktarma, yöneticinin ekranda gördüğü bağ hâlâ geçerliyse yapılır.
  if (expected.profile_id) query = query.eq("profile_id", expected.profile_id);
  if (expected.profile_id === null) query = query.is("profile_id", null);
  const { data, error } = await query.select("id").maybeSingle();
  if (error) throw new Error(`Kart güncellenemedi: ${error.message}`);
  if (!data) return failure(CHANGED_MEANWHILE);
  refresh();
  return { ok: true };
}

const generateSchema = z.object({
  count: z.coerce.number("Bir sayı yazın.").int("Bir sayı yazın.").min(1, "En az 1 kart.").max(500, "Bir seferde en fazla 500 kart."),
  batch: optionalText(80),
});

export async function generateCards(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = generateSchema.safeParse(textValues(formData));
  if (!parsed.success) return failure("Kartlar üretilmedi.", fieldErrors(parsed.error));

  const { count, batch } = parsed.data;
  const codes = new Set<string>();
  while (codes.size < count) codes.add(generateCardCode());
  const { error } = await createServiceClient().from("cards").insert([...codes].map((code) => ({ code, batch })));
  if (error) throw new Error(`Kartlar üretilemedi: ${error.message}`);
  refresh();
  return { ok: true, message: `${count} kart üretildi.` };
}

/** Kart sayfasındaki form: boş kartı bağlar, bağlı kartı aktarır. */
export async function assignCard(cardId: string, currentProfileId: string | null, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim().replace(/^.*\//, "").toLowerCase();
  const { data: profile, error } = await createServiceClient()
    .from("profiles").select("id").eq("slug", slug).maybeSingle();
  if (error) throw new Error(`Profil okunamadı: ${error.message}`);
  if (!profile) return failure("Kart bağlanmadı.", { slug: "Bu adreste bir profil yok." });
  if (profile.id === currentProfileId) return failure("Kart zaten bu profile bağlı.");
  const result = await updateCard(cardId, { profile_id: profile.id, status: "active" }, { profile_id: currentProfileId });
  return result.ok ? { ok: true, message: "Kart artık bu profili açıyor." } : result;
}

/** Profil sayfasındaki form. Başkasına bağlı kartı buradan aktarmaz, yanlış kod fark edilsin. */
export async function assignCardByCode(profileId: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const code = parseCardCode(String(formData.get("code") ?? ""));
  if (!code) return failure("Kart bağlanmadı.", { code: "Kart kodu 8 harf ve rakamdan oluşur." });
  const { data: card, error } = await createServiceClient()
    .from("cards").select("id, status, profile_id").eq("code", code).maybeSingle();
  if (error) throw new Error(`Kart okunamadı: ${error.message}`);
  if (!card) return failure("Kart bağlanmadı.", { code: "Bu kodla bir kart yok." });
  if (card.profile_id) return failure("Kart bağlanmadı.", { code: "Bu kart bir profile bağlı. Aktarmak için kartın sayfasını açın." });
  if (card.status === "disabled") return failure("Kart bağlanmadı.", { code: "Bu kart kapalı. Önce kartın sayfasından açın." });
  return updateCard(card.id, { profile_id: z.uuid().parse(profileId), status: "active" }, { profile_id: null });
}

export async function detachCard(cardId: string): Promise<ActionResult> {
  await requireAdmin();
  return updateCard(cardId, { profile_id: null, status: "unassigned" });
}

/** Kapatılan kart bağlı olduğu profili hatırlar, yeniden açılınca aynı yere gider. */
export async function setCardEnabled(cardId: string, profileId: string | null, isEnabled: boolean): Promise<ActionResult> {
  await requireAdmin();
  const status = !isEnabled ? "disabled" : profileId ? "active" : "unassigned";
  return updateCard(cardId, { status }, { profile_id: profileId });
}

export async function setCardWritten(cardId: string, isWritten: boolean): Promise<ActionResult> {
  await requireAdmin();
  return updateCard(cardId, { written_at: isWritten ? new Date().toISOString() : null });
}

export async function saveCardNote(cardId: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const parsed = optionalText(500).safeParse(formData.get("note"));
  if (!parsed.success) return failure("Not kaydedilmedi.", { note: parsed.error.issues[0]?.message });
  const result = await updateCard(cardId, { note: parsed.data });
  return result.ok ? { ok: true, message: "Not kaydedildi." } : result;
}
