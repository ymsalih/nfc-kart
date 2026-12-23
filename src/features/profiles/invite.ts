"use server";

import { refresh } from "next/cache";
import { getSiteUrl } from "@/config/site-url";
import { accessLink } from "@/features/auth/links";
import { type ActionResult, failure } from "@/lib/action-result";
import { isAdmin, requireAdmin } from "@/lib/auth";
import { emailField } from "@/lib/fields";
import { createServiceClient } from "@/lib/supabase/service";
import { loadForEdit } from "./edit";

export type InviteResult = ActionResult & { link?: string };

/**
 * Yeni kişiye davet, hesabı olana şifre yenileme linki üretir. E-posta göndermez, linki yönetici iletir.
 * E-posta değiştirilirse kişinin giriş adresi değişir: yanlış yazılan ya da artık açılamayan adres için.
 */
export async function createInvite(profileId: string, formData: FormData): Promise<InviteResult> {
  await requireAdmin();
  const profile = await loadForEdit(profileId);
  if (!profile) throw new Error("Profil bulunamadı.");
  const parsed = emailField.safeParse(formData.get("email"));
  if (!parsed.success || !parsed.data) return failure("Link üretilmedi.", { email: "Geçerli bir e-posta adresi yazın." });
  const email = parsed.data;
  const supabase = createServiceClient();
  const { admin } = supabase.auth;
  const ownerId = profile.row.owner_id;

  if (ownerId) {
    const { data: owner, error } = await admin.getUserById(ownerId);
    if (error) throw new Error(`Hesap okunamadı: ${error.code}`);
    if (owner.user.email !== email) {
      const { error: emailError } = await admin.updateUserById(ownerId, { email, email_confirm: true });
      if (emailError?.code === "email_exists") return failure("Link üretilmedi.", { email: "Bu adresle başka bir hesap var." });
      if (emailError) throw new Error(`E-posta değiştirilemedi: ${emailError.code}`);
    }
  }

  let type: "invite" | "recovery" = "invite";
  let { data, error } = await admin.generateLink({ type, email });
  if (error?.code === "email_exists") {
    type = "recovery";
    ({ data, error } = await admin.generateLink({ type, email }));
  }
  if (error || !data.user) throw new Error(`Link üretilemedi: ${error?.code}`);

  if (data.user.id !== ownerId) {
    if (isAdmin(data.user)) return failure("Link üretilmedi.", { email: "Bu adres bir yönetici hesabına ait." });
    const { error: ownerError } = await supabase.from("profiles").update({ owner_id: data.user.id }).eq("id", profile.row.id);
    if (ownerError?.code === "23505") return failure("Link üretilmedi.", { email: "Bu adres başka bir profile bağlı." });
    if (ownerError) throw new Error(`Hesap profile bağlanamadı: ${ownerError.message}`);
  }
  refresh();
  return { ok: true, message: "Link hazır. Tek kullanımlıktır, yenisini üretince eskisi çalışmaz.", link: accessLink(getSiteUrl(), type, data.properties.hashed_token) };
}
