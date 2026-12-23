import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { visitorHash } from "@/lib/visitor";
import type { Visit } from "./visit";

const HOURLY_LIMIT = 10;

/** Yanıttan sonra çalışır. Hata yalnızca loglanır, ziyaretçiyi hiç etkilemez. */
export async function recordScan(card: { cardId: string; profileId: string }, visit: Visit, headers: Headers) {
  try {
    const supabase = createServiceClient();
    const hash = visitorHash(headers);
    // Aynı kişinin sayacı şişirmesini önler, fazlası sessizce sayılmaz.
    const { data: allowed, error: limitError } = await supabase.rpc("consume_rate_limit", {
      p_key: `scan:${card.cardId}:${hash}`, p_limit: HOURLY_LIMIT, p_window_seconds: 3600,
    });
    if (limitError) throw new Error(`Hız sınırı okunamadı: ${limitError.message}`);
    if (!allowed) return;

    const { error } = await supabase
      .from("scans")
      .insert({ card_id: card.cardId, profile_id: card.profileId, visitor_hash: hash, ...visit });
    if (error) throw new Error(`Okutma kaydedilemedi: ${error.message}`);
  } catch (error) {
    console.error(error);
  }
}
