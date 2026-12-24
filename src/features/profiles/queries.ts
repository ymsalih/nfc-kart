import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isValidSlug } from "@/lib/slug";
import { createServiceClient } from "@/lib/supabase/service";
import { latestUpdate } from "./latest-update";
import { photoVersion } from "./photo-version";
import type { ProfileInput } from "@/sectors/types";

export interface PublicProfile extends ProfileInput {
  id: string;
  sector: string;
  /** Verinin okunduğu an. Süresi dolan duyuru buna göre ayıklanır. */
  loadedAt: Date;
  /** Yalnızca var ya da yok bilgisi. IBAN'ın kendisini ziyaretçi düğmeye basınca revealIbans verir. */
  hasIban: boolean;
  hasCv: boolean;
  /** Yüklenmiş fotoğrafın sürümü. null: fotoğraf yok. */
  photoVersion: string | null;
}

export type ProfileLookup =
  | { status: "found"; profile: PublicProfile }
  | { status: "moved"; slug: string }
  | { status: "missing" };

/** Panel ve yönetim bir şey değiştirince bu etiketleri yeniler. */
export const profileTags = {
  slug: (slug: string) => `profile-slug:${slug}`,
  profile: (id: string) => `profile:${id}`,
  organization: (id: string) => `organization:${id}`,
};

/**
 * Herkese açık profilin tek okuma yolu. Yalnızca yayındaki profili ve sayfada görünen
 * alanları döndürür; ne buraya ne de önbelleğe IBAN, giriş e-postası ya da sahibin kimliği girer.
 */
export async function getPublicProfile(slug: string): Promise<ProfileLookup> {
  // Botların uydurduğu adresler veritabanına ve önbelleğe gitmesin.
  return isValidSlug(slug) ? loadProfile(slug) : { status: "missing" };
}

async function loadProfile(slug: string): Promise<ProfileLookup> {
  "use cache";
  cacheTag(profileTags.slug(slug));

  const supabase = createServiceClient();
  const { data: row, error } = await supabase
    .from("profiles")
    .select(
      `id, sector, palette, full_name, title, company, phone, whatsapp, whatsapp_message, email, iban_locked_at, updated_at,
       organizations (id, name, phone, address, maps_url, website),
       profile_blocks (type, data, schema_version), changes:profile_blocks (updated_at),
       bank_accounts (id), cv_files (uploaded_at), profile_photos (uploaded_at)`,
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .eq("profile_blocks.is_visible", true)
    .order("position", { referencedTable: "profile_blocks" })
    .maybeSingle();
  // Hata önbelleğe girmez: önceki sayfa varsa o gösterilmeye devam eder.
  if (error) throw new Error(`Profil okunamadı: ${error.message}`);

  if (!row) {
    cacheLife("minutes");
    const { data: old, error: historyError } = await supabase
      .from("slug_history")
      .select("profiles!inner (id, slug)")
      .eq("slug", slug)
      .eq("profiles.is_published", true)
      .maybeSingle();
    if (historyError) throw new Error(`Eski adres okunamadı: ${historyError.message}`);
    if (!old) return { status: "missing" };
    cacheTag(profileTags.profile(old.profiles.id));
    return { status: "moved", slug: old.profiles.slug };
  }

  // Saatte bir tazelenir. Veritabanına ulaşılamazsa eldeki sayfa 30 gün boyunca açılır.
  cacheLife({ stale: 300, revalidate: 3600, expire: 30 * 24 * 3600 });
  const organization = row.organizations;
  cacheTag(profileTags.profile(row.id));
  if (organization) cacheTag(profileTags.organization(organization.id));

  return {
    status: "found",
    profile: {
      id: row.id,
      sector: row.sector,
      palette: row.palette,
      loadedAt: new Date(),
      updatedAt: latestUpdate(row, row.changes),
      hasIban: row.iban_locked_at === null && row.bank_accounts.length > 0,
      hasCv: row.cv_files !== null,
      photoVersion: photoVersion(row.profile_photos),
      profile: {
        fullName: row.full_name,
        title: row.title,
        company: row.company,
        phone: row.phone,
        whatsapp: row.whatsapp,
        whatsappMessage: row.whatsapp_message,
        email: row.email,
      },
      organization: organization && {
        name: organization.name,
        phone: organization.phone,
        address: organization.address,
        mapsUrl: organization.maps_url,
        website: organization.website,
      },
      blocks: row.profile_blocks.map((block) => ({
        type: block.type,
        data: block.data,
        schemaVersion: block.schema_version,
      })),
    },
  };
}
