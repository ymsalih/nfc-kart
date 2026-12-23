"use server";

import { refresh, updateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { type EditableProfile, loadForEdit, requireOwn } from "@/features/profiles/edit";
import { profileTags } from "@/features/profiles/queries";
import { type ActionResult, failure } from "@/lib/action-result";
import { requireAdmin, requireUser, verifyPassword } from "@/lib/auth";
import { fieldErrors, textValues } from "@/lib/fields";
import { allow } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";
import { notifyIbanChange } from "./notify";
import { activeAccounts, listBankAccounts } from "./queries";
import { bankAccountSchema } from "./schema";

const QUARTER_HOUR = 15 * 60;

/** Veritabanı tetikleyicisinin (guard_bank_account_insert) verdiği hatalar. */
const REJECTIONS: Record<string, string> = {
  bank_account_cooldown: "Şifreniz ya da e-postanız son 24 saat içinde değişti. Güvenliğiniz için IBAN bu süre dolunca eklenebilir.",
  bank_account_locked: "IBAN bölümünüz bizim tarafımızdan gizlendi. Açılması için bize ulaşın.",
  bank_account_limit: "En fazla 2 IBAN ekleyebilirsiniz. Önce birini kaldırın.",
};

function published({ row }: EditableProfile) {
  updateTag(profileTags.profile(row.id));
  refresh();
}

/** Var olan kayıt güncellenmez: değişiklik yeni kayıttır, eskisi pasif olarak saklanır. */
export async function addBankAccount(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const profile = await requireOwn();
  if (!profile.sector.allowedBlocks.includes("iban")) return failure("Bu sayfada IBAN bölümü yok.");

  const parsed = bankAccountSchema.safeParse(textValues(formData));
  if (!parsed.success) return failure(Object.values(fieldErrors(parsed.error))[0]!);
  const { holder_name, iban, bank_name, replaces } = parsed.data;

  if (!(await allow(`iban-password:${user.id}`, 5, QUARTER_HOUR))) {
    return failure("Çok sayıda deneme yapıldı. 15 dakika sonra yeniden deneyin.");
  }
  if (!(await verifyPassword(user, String(formData.get("password") ?? "")))) {
    return failure("IBAN kaydedilmedi.", { password: "Şifre hatalı." });
  }

  const active = activeAccounts(await listBankAccounts(profile));
  if (active.some((account) => account.iban === iban)) return failure("Bu IBAN zaten sayfanızda.");

  // Ekleme yalnızca gizli anahtarla olur, böylece şifre adımı atlanamaz. Sahibi tetikleyici de denetler.
  const { error } = await createServiceClient()
    .from("bank_accounts").insert({ holder_name, iban, bank_name, profile_id: profile.row.id, created_by: user.id });
  if (error) {
    const reason = REJECTIONS[error.message];
    if (reason) return failure(reason);
    // error.details satırın kendisini içerebilir, loga yalnızca kod yazılır.
    throw new Error(`IBAN kaydedilemedi: ${error.code}`);
  }
  if (user.email) after(notifyIbanChange.bind(null, user.email, "added", iban));

  const isReplaced = !replaces || (await deactivate(profile, replaces)) !== null;
  published(profile);
  return isReplaced ? { ok: true } : failure("Yeni IBAN eklendi ama eskisi kaldırılamadı. Eskisini listeden kaldırın.");
}

/** Pasifleştirilen IBAN'ı döndürür. null: böyle bir kayıt yok ya da başkasının. */
async function deactivate({ client, row }: EditableProfile, id: string): Promise<string | null> {
  const { data, error } = await client
    .from("bank_accounts").update({ is_active: false })
    .eq("id", id).eq("profile_id", row.id).eq("is_active", true)
    .select("iban").maybeSingle();
  if (error) throw new Error(`IBAN kaldırılamadı: ${error.code}`);
  return data?.iban ?? null;
}

export async function removeBankAccount(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const profile = await requireOwn();
  const iban = await deactivate(profile, z.uuid().parse(id));
  if (!iban) return failure("Bu IBAN zaten kaldırılmış. Sayfayı yenileyin.");
  if (user.email) after(notifyIbanChange.bind(null, user.email, "removed", iban));
  published(profile);
  return { ok: true };
}

/** Şüpheli durumda yönetici IBAN'ı gizler. Gizliyken kart sahibi yenisini de ekleyemez. */
export async function setIbanHidden(profileId: string, isHidden: boolean): Promise<ActionResult> {
  await requireAdmin();
  const profile = await loadForEdit(profileId);
  if (!profile) throw new Error("Profil bulunamadı.");
  const { error } = await profile.client
    .from("profiles").update({ iban_locked_at: isHidden ? new Date().toISOString() : null }).eq("id", profile.row.id);
  if (error) throw new Error(`IBAN gizlenemedi: ${error.message}`);
  published(profile);
  return { ok: true };
}
