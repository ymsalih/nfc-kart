import "server-only";
import { connection } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * Ücretsiz veritabanı 7 gün hareketsiz kalınca durdurulur. Dışarıdaki zamanlayıcı bu adresi
 * çağırarak onu uyanık tutar ve 503 gelirse haber verir. Veri döndürmez (SPEC, bölüm 12).
 */
export async function GET() {
  await connection();
  const isUp = await createServiceClient()
    .from("profiles")
    .select("id")
    .limit(1)
    .abortSignal(AbortSignal.timeout(10_000))
    .then(({ error }) => {
      if (error) console.error(`Sağlık denetimi: ${error.message}`);
      return !error;
    });
  return Response.json({ ok: isUp }, { status: isUp ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
