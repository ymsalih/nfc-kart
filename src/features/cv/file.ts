import "server-only";
import { slugify } from "@/lib/slug";
import type { createServiceClient } from "@/lib/supabase/service";

/** PDF'i tarayıcıda açılacak biçimde döndürür. null: yüklenmiş CV yok. Yetkiyi çağıran denetler. */
export async function cvResponse(
  client: ReturnType<typeof createServiceClient>, profile: { id: string; fullName: string },
): Promise<Response | null> {
  const { data, error } = await client.from("cv_files").select("content").eq("profile_id", profile.id).maybeSingle();
  if (error) throw new Error(`CV okunamadı: ${error.code}`);
  if (!data) return null;
  // Postgres ikili veriyi "\\x2550…" biçiminde yollar.
  return new Response(Buffer.from(data.content.slice(2), "hex"), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${slugify(profile.fullName) || "kisi"}-cv.pdf"`,
      // Kaldırılan CV hiçbir yerde açık kalmasın.
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
