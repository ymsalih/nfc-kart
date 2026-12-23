import "server-only";
import { createServiceClient } from "./supabase/service";

/** Sayacı artırır. Sınır aşıldıysa false. */
export async function allow(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const { data, error } = await createServiceClient().rpc("consume_rate_limit", {
    p_key: key, p_limit: limit, p_window_seconds: windowSeconds,
  });
  if (error) throw new Error(`Hız sınırı okunamadı: ${error.message}`);
  return data;
}
