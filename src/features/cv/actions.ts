"use server";

import { refresh, updateTag } from "next/cache";
import { type EditableProfile, loadForEdit } from "@/features/profiles/edit";
import { profileTags } from "@/features/profiles/queries";
import { type ActionResult, failure } from "@/lib/action-result";
import { cvError } from "./schema";

async function open(profileId: string): Promise<EditableProfile> {
  const profile = await loadForEdit(profileId);
  if (!profile?.sector.allowedBlocks.includes("cv")) throw new Error("CV eklenebilecek profil bulunamadı.");
  return profile;
}

function published({ row }: EditableProfile) {
  updateTag(profileTags.profile(row.id));
  refresh();
}

/** Yeni dosya eskisinin yerine geçer, eskisi saklanmaz. */
export async function uploadCv(profileId: string, formData: FormData): Promise<ActionResult> {
  const profile = await open(profileId);
  const file = formData.get("cv");
  const problem = await cvError(file);
  if (problem) return failure("CV yüklenmedi.", { cv: problem });

  const content = Buffer.from(await (file as File).arrayBuffer());
  const { error } = await profile.client.from("cv_files").upsert({
    profile_id: profile.row.id, content: `\\x${content.toString("hex")}`, uploaded_at: new Date().toISOString(),
  });
  if (error) throw new Error(`CV kaydedilemedi: ${error.code}`);
  published(profile);
  return { ok: true, message: "CV yüklendi." };
}

export async function removeCv(profileId: string): Promise<ActionResult> {
  const profile = await open(profileId);
  const { error } = await profile.client.from("cv_files").delete().eq("profile_id", profile.row.id);
  if (error) throw new Error(`CV kaldırılamadı: ${error.code}`);
  published(profile);
  return { ok: true };
}
