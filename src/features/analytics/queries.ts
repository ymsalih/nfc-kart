import "server-only";
import type { EditableProfile } from "@/features/profiles/edit";
import { periodStarts } from "./period";

export interface ScanCounts { nfc: number; qr: number }

/** Bu haftanın ve bu ayın okutmaları. Kart sahibinin kendi yetkisiyle okunur. */
export async function getScanSummary({ client, row }: EditableProfile): Promise<{ week: ScanCounts; month: ScanCounts }> {
  const { week, month } = periodStarts(new Date());
  const count = async (source: "nfc" | "qr", since: Date) => {
    const { count: total, error } = await client
      .from("scans").select("id", { count: "exact", head: true })
      .eq("profile_id", row.id).eq("source", source).gte("created_at", since.toISOString());
    if (error) throw new Error(`Okutmalar sayılamadı: ${error.message}`);
    return total ?? 0;
  };
  const [weekNfc, weekQr, monthNfc, monthQr] = await Promise.all([
    count("nfc", week), count("qr", week), count("nfc", month), count("qr", month),
  ]);
  return { week: { nfc: weekNfc, qr: weekQr }, month: { nfc: monthNfc, qr: monthQr } };
}
