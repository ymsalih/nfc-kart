"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { type ActionResult, failure } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/service";
import { loadForEdit } from "./edit";
import { profileTags } from "./queries";

/**
 * Kişinin silinme isteği: sayfası, giriş hesabı, IBAN'ı, numaraları ve okutmaları kalıcı olarak gider.
 * Kartlar silinmez, boşa çıkar ve kapanır. Profil en son silinir: yarıda kalırsa düğmeye yeniden basmak yeter.
 */
export async function deleteProfile(profileId: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const profile = await loadForEdit(profileId);
  if (!profile) return failure("Bu profil zaten silinmiş.");
  const { id, slug, owner_id: ownerId } = profile.row;
  if (String(formData.get("confirm_slug") ?? "").trim() !== slug) {
    return failure("Profil silinmedi.", { confirm_slug: `Onaylamak için ${slug} yazın.` });
  }

  const supabase = createServiceClient();
  // Kart notunda kişinin adı geçebilir.
  const { error: cardError } = await supabase
    .from("cards").update({ profile_id: null, status: "disabled", note: null }).eq("profile_id", id);
  if (cardError) throw new Error(`Kartlar ayrılamadı: ${cardError.message}`);
  if (ownerId) {
    const { error } = await supabase.auth.admin.deleteUser(ownerId);
    if (error && error.code !== "user_not_found") throw new Error(`Hesap silinemedi: ${error.code}`);
  }
  // Bölümler, numaralar, okutmalar, IBAN'lar ve eski adresler profille birlikte silinir (on delete cascade).
  const { error } = await supabase.from("profiles").delete().eq("id", id);
  if (error) throw new Error(`Profil silinemedi: ${error.message}`);

  updateTag(profileTags.slug(slug));
  updateTag(profileTags.profile(id));
  redirect("/yonetim/profiller");
}
