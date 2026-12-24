import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { profileTags } from "@/features/profiles/queries";
import { createServiceClient } from "@/lib/supabase/service";

type Client = ReturnType<typeof createServiceClient>;

/** JPEG, base64. null: yüklenmiş fotoğraf yok. Yetkiyi çağıran denetler. */
export async function readPhoto(client: Client, profileId: string): Promise<string | null> {
  const { data, error } = await client.from("profile_photos").select("content").eq("profile_id", profileId).maybeSingle();
  if (error) throw new Error(`Fotoğraf okunamadı: ${error.code}`);
  // Postgres ikili veriyi "\\xffd8…" biçiminde yollar.
  return data && Buffer.from(data.content.slice(2), "hex").toString("base64");
}

/** Yayındaki profilin fotoğrafı. Her ziyarette veritabanına gidilmez. */
export async function readPublicPhoto(profileId: string): Promise<string | null> {
  "use cache";
  cacheTag(profileTags.profile(profileId));
  cacheLife({ stale: 300, revalidate: 3600, expire: 24 * 3600 });
  return readPhoto(createServiceClient(), profileId);
}

export const photoResponse = (photo: string, cacheControl: string) =>
  new Response(Buffer.from(photo, "base64"), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": cacheControl, "X-Robots-Tag": "noindex" },
  });
