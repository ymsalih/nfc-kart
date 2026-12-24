"use server";

import { headers } from "next/headers";
import { z } from "zod";
import type { RevealIbansResult } from "@/blocks/iban/state";
import { allow } from "@/lib/rate-limit";
import { reportError } from "@/lib/report-error";
import { createServiceClient } from "@/lib/supabase/service";
import { visitorHash } from "@/lib/visitor";
import { getSector } from "@/sectors/registry";

const HOUR = 3600;

/** Ziyaretçi işlemi: oturum yoktur, hız sınırı vardır (SPEC, bölüm 7.2). */
export async function revealIbans(profileId: string): Promise<RevealIbansResult> {
  try {
    const id = z.uuid().parse(profileId);
    const visitor = visitorHash(await headers());
    // Bir ağdaki aynı model telefonlar aynı kişi sayılır: dükkânın kablosuz ağındaki müşteriler gibi.
    // Sırayla: aynı kişi aynı sayfada, aynı kişi bütün sayfalarda, bütün ziyaretçiler bu sayfada.
    const allowed =
      (await allow(`iban:${id}:${visitor}`, 30, HOUR)) &&
      (await allow(`iban-visitor:${visitor}`, 40, HOUR)) &&
      (await allow(`iban:${id}`, 300, HOUR));
    if (!allowed) return { ok: false, message: "Çok sayıda deneme yapıldı. Bir saat sonra yeniden dene." };

    const { data: profile, error } = await createServiceClient()
      .from("profiles")
      .select("sector, profile_blocks!inner (type), bank_accounts!inner (iban, holder_name, bank_name)")
      .eq("id", id)
      .eq("is_published", true)
      .is("iban_locked_at", null)
      .eq("profile_blocks.type", "iban")
      .eq("profile_blocks.is_visible", true)
      .order("created_at", { referencedTable: "bank_accounts" })
      .maybeSingle();
    if (error) throw new Error(`IBAN okunamadı: ${error.code}`);
    if (!profile || !getSector(profile.sector)?.allowedBlocks.includes("iban")) {
      return { ok: false, message: "Bu sayfada artık IBAN yok." };
    }
    return {
      ok: true,
      accounts: profile.bank_accounts.map((account) => ({
        iban: account.iban, holderName: account.holder_name, bankName: account.bank_name,
      })),
    };
  } catch (error) {
    reportError(error, "IBAN gösterme");
    return { ok: false, message: "IBAN açılamadı. Biraz sonra yeniden dene." };
  }
}
