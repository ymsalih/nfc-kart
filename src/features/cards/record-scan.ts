import "server-only";
import { allow } from "@/lib/rate-limit";
import { reportError } from "@/lib/report-error";
import { createServiceClient } from "@/lib/supabase/service";
import { visitorHash } from "@/lib/visitor";
import type { Visit } from "./visit";

const HOURLY_LIMIT = 10;

/** Yanıttan sonra çalışır. Hata yalnızca loglanır, ziyaretçiyi hiç etkilemez. */
export async function recordScan(card: { cardId: string; profileId: string }, visit: Visit, headers: Headers) {
  try {
    const hash = visitorHash(headers);
    // Aynı kişinin sayacı şişirmesini önler, fazlası sessizce sayılmaz.
    if (!(await allow(`scan:${card.cardId}:${hash}`, HOURLY_LIMIT, 3600))) return;

    const { error } = await createServiceClient()
      .from("scans")
      .insert({ card_id: card.cardId, profile_id: card.profileId, visitor_hash: hash, ...visit });
    if (error) throw new Error(`Okutma kaydedilemedi: ${error.message}`);
  } catch (error) {
    reportError(error, "Okutma sayımı");
  }
}
