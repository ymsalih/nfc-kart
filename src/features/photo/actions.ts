"use server";

import { refresh, updateTag } from "next/cache";
import { type EditableProfile, loadForEdit } from "@/features/profiles/edit";
import { profileTags } from "@/features/profiles/queries";
import { type ActionResult, failure } from "@/lib/action-result";
import { photoError } from "./schema";

async function open(profileId: string): Promise<EditableProfile> {
  const profile = await loadForEdit(profileId);
  if (!profile?.sector.hasPhoto) throw new Error("Fotoğraf eklenebilecek profil bulunamadı.");
  return profile;
}

function published({ row }: EditableProfile) {
  updateTag(profileTags.profile(row.id));
  refresh();
}

/** Yeni fotoğraf eskisinin yerine geçer, eskisi saklanmaz. */
export async function uploadPhoto(profileId: string, formData: FormData): Promise<ActionResult> {
  const profile = await open(profileId);
  const file = formData.get("photo");
  const problem = await photoError(file);
  if (problem) return failure("Fotoğraf kaydedilmedi.", { photo: problem });

  const content = Buffer.from(await (file as Blob).arrayBuffer());
  const { error } = await profile.client.from("profile_photos").upsert({
    profile_id: profile.row.id, content: `\\x${content.toString("hex")}`, uploaded_at: new Date().toISOString(),
  });
  if (error) throw new Error(`Fotoğraf kaydedilemedi: ${error.code}`);
  published(profile);
  return { ok: true, message: "Fotoğraf kaydedildi." };
}

export async function removePhoto(profileId: string): Promise<ActionResult> {
  const profile = await open(profileId);
  const { error } = await profile.client.from("profile_photos").delete().eq("profile_id", profile.row.id);
  if (error) throw new Error(`Fotoğraf kaldırılamadı: ${error.code}`);
  published(profile);
  return { ok: true };
}
