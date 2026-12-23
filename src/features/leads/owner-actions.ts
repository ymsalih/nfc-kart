"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { type ActionResult, failure } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";

const MISSING = "Bu numara artık listede yok. Sayfayı yenileyin.";

// Kimin numarası olduğunu RLS denetler: başkasının kaydı hiç bulunamaz.

export async function setLeadContacted(id: string, isContacted: boolean): Promise<ActionResult> {
  await requireUser();
  const values = z.object({ id: z.uuid(), isContacted: z.boolean() }).parse({ id, isContacted });
  const { data, error } = await (await createSessionClient())
    .from("leads").update({ status: values.isContacted ? "contacted" : "new" }).eq("id", values.id).select("id");
  if (error) throw new Error(`Numara işaretlenemedi: ${error.message}`);
  if (!data.length) return failure(MISSING);
  refresh();
  return { ok: true };
}

export async function deleteLead(id: string): Promise<ActionResult> {
  await requireUser();
  const { data, error } = await (await createSessionClient())
    .from("leads").delete().eq("id", z.uuid().parse(id)).select("id");
  if (error) throw new Error(`Numara silinemedi: ${error.message}`);
  if (!data.length) return failure(MISSING);
  refresh();
  return { ok: true };
}
