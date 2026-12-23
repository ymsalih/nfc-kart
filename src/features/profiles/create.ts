import "server-only";
import { randomInt } from "node:crypto";
import { blockRegistry } from "@/blocks/registry";
import { isValidSlug, slugify } from "@/lib/slug";
import type { Database } from "@/lib/supabase/database.types";
import { createServiceClient } from "@/lib/supabase/service";
import { allowsExternalLinks } from "@/sectors/resolve";
import type { SectorDefinition } from "@/sectors/types";

type ProfileInsert = Database["public"]["Tables"]["profiles"]["Insert"];
export type NewProfile = Omit<ProfileInsert, "slug" | "sector" | "palette">;

/** Addan adres üretir. Dolu ya da ayrılmış adresin sonuna sayı ekler: ahmet-yilmaz-482 */
async function pickSlugs(names: string[]): Promise<string[]> {
  const bases = names.map((name) => slugify(name).slice(0, 50).replace(/-+$/, ""));
  const wanted = [...new Set(bases)];
  const supabase = createServiceClient();
  const taken = new Set<string>();
  for (const table of ["profiles", "slug_history"] as const) {
    const { data, error } = await supabase.from(table).select("slug").in("slug", wanted);
    if (error) throw new Error(`Adresler okunamadı: ${error.message}`);
    for (const { slug } of data) taken.add(slug);
  }
  return bases.map((base) => {
    let slug = base;
    while (!isValidSlug(slug) || taken.has(slug)) slug = `${base || "profil"}-${randomInt(100, 1000)}`;
    taken.add(slug);
    return slug;
  });
}

/** Profilleri taslak olarak, sektörün varsayılan bloklarıyla birlikte açar. Hepsi ya da hiçbiri eklenir. */
export async function createProfiles(sector: SectorDefinition, profiles: NewProfile[]): Promise<string[]> {
  const slugs = await pickSlugs(profiles.map((profile) => profile.full_name));
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("profiles")
    .insert(profiles.map((profile, index) => ({
      ...profile, whatsapp: allowsExternalLinks(sector) ? profile.whatsapp : null,
      slug: slugs[index]!, sector: sector.id, palette: sector.palettes[0].id,
    })))
    .select("id");
  if (error) throw new Error(`Profil açılamadı: ${error.message}`);

  const ids = data.map((profile) => profile.id);
  const { error: blockError } = await supabase.from("profile_blocks").insert(
    ids.flatMap((profileId) =>
      sector.defaultBlocks.map(({ type, data: initial }, position) => {
        const definition = blockRegistry.get(type)!;
        return { profile_id: profileId, type, position, data: initial ?? definition.defaults, schema_version: definition.version };
      }),
    ),
  );
  if (blockError) {
    await supabase.from("profiles").delete().in("id", ids);
    throw new Error(`Bloklar eklenemedi: ${blockError.message}`);
  }
  return ids;
}
