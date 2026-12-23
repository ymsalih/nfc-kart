"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { HONEYPOT_FIELD, type LeadState, type LeadValues } from "@/blocks/lead_form/state";
import { createServiceClient } from "@/lib/supabase/service";
import { visitorHash } from "@/lib/visitor";
import { getSector } from "@/sectors/registry";
import { NOTICE_VERSION } from "./notice";
import { leadSchema } from "./schema";

const HOUR = 3600;
const SUCCESS = "Numaran iletildi, geri aranacaksın.";

function readValues(formData: FormData): LeadValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value.slice(0, 1000) : "";
  };
  return { name: text("name"), phone: text("phone"), note: text("note") };
}

function validate(formData: FormData) {
  const values = readValues(formData);
  const { data: lead, error } = leadSchema.safeParse(values);
  if (lead) return { values, lead };
  const { fieldErrors } = z.flattenError(error);
  const invalid: LeadState = {
    status: "error",
    values,
    fields: { name: fieldErrors.name?.[0], phone: fieldErrors.phone?.[0], note: fieldErrors.note?.[0] },
  };
  return { values, invalid };
}

/** Ziyaretçi işlemi: oturum yoktur, hız sınırı vardır (SPEC, bölüm 12). */
export async function submitLead(
  profileId: string,
  _previous: LeadState,
  formData: FormData,
): Promise<LeadState> {
  // Botu haberdar etmeden kaydı atla.
  if (formData.get(HONEYPOT_FIELD)) return { status: "success", message: SUCCESS };

  const { values, lead, invalid } = validate(formData);
  if (invalid) return invalid;

  try {
    const id = z.uuid().parse(profileId);
    const supabase = createServiceClient();

    const isAllowed = async (key: string, limit: number) => {
      const { data, error } = await supabase.rpc("consume_rate_limit", {
        p_key: key, p_limit: limit, p_window_seconds: HOUR,
      });
      if (error) throw new Error(`Hız sınırı okunamadı: ${error.message}`);
      return data;
    };
    // İkinci sınır, çok sayıda adresten gelen toplu gönderim içindir.
    const allowed =
      (await isAllowed(`lead:${id}:${visitorHash(await headers())}`, 5)) &&
      (await isAllowed(`lead:${id}`, 60));
    if (!allowed) {
      return { status: "error", values, message: "Çok sayıda deneme yapıldı. Bir saat sonra yeniden dene." };
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, sector, profile_blocks!inner (type)")
      .eq("id", id)
      .eq("is_published", true)
      .eq("profile_blocks.type", "lead_form")
      .eq("profile_blocks.is_visible", true)
      .maybeSingle();
    if (error) throw new Error(`Profil okunamadı: ${error.message}`);
    if (!profile || !getSector(profile.sector)?.allowedBlocks.includes("lead_form")) {
      return { status: "error", values, message: "Bu sayfa artık numara kabul etmiyor." };
    }

    const { error: insertError } = await supabase
      .from("leads")
      .insert({ profile_id: id, ...lead, notice_version: NOTICE_VERSION });
    if (insertError) throw new Error(`Numara kaydedilemedi: ${insertError.code}`);
    return { status: "success", message: SUCCESS };
  } catch (error) {
    console.error(error);
    return { status: "error", values, message: "Numaran gönderilemedi. Biraz sonra yeniden dene." };
  }
}

/** Örnek sayfaların formu: denetler ama hiçbir şey kaydetmez. */
export async function submitDemoLead(_previous: LeadState, formData: FormData): Promise<LeadState> {
  const { invalid } = validate(formData);
  return invalid ?? { status: "success", message: "Bu bir örnek sayfa, numaran kaydedilmedi." };
}
