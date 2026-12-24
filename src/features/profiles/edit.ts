import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { readBlockData } from "@/blocks/read";
import { blockRegistry } from "@/blocks/registry";
import type { AnyBlockDefinition, OrganizationContent } from "@/blocks/types";
import { homePath, isAdmin, requireUser } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getSector } from "@/sectors/registry";
import type { SectorDefinition } from "@/sectors/types";
import { photoVersion } from "./photo-version";

export interface EditableBlock {
  type: string;
  data: unknown;
  isVisible: boolean;
  /** false: sektörde var ama bu profile hiç eklenmemiş. */
  isStored: boolean;
  /** Ziyaretçiye gösterecek bir şeyi yok. Ofisten gelen adres ve site dolu sayılır. */
  isEmpty: boolean;
  schemaVersion: number;
  flaggedTerms: string[];
}

/**
 * Düzenleme ekranlarının ve işlemlerinin ortak girişi: yetkiyi denetler, taslak dahil profili okur.
 * Yönetici her profili gizli anahtarla, kart sahibi yalnızca kendisininkini RLS altında açar.
 */
export const loadForEdit = cache(async (id: string) => {
  const user = await requireUser();
  if (!/^[\da-f-]{36}$/i.test(id)) return null;
  return isAdmin(user) ? read(createServiceClient(), { id }) : read(await createSessionClient(), { id, owner_id: user.id });
});
export type EditableProfile = NonNullable<Awaited<ReturnType<typeof loadForEdit>>>;

/** Panelin kendi profili. null: hesaba bağlı profil yok. */
export const loadOwn = cache(async () => {
  const user = await requireUser();
  if (isAdmin(user)) redirect(homePath(user));
  return read(await createSessionClient(), { owner_id: user.id });
});

/** Panelin alt sayfaları: bağlı profil yoksa açıklaması /panel'dedir. */
export const requireOwn = async (): Promise<EditableProfile> => (await loadOwn()) ?? redirect("/panel");

type Client = ReturnType<typeof createServiceClient>;

async function read(client: Client, filter: { id?: string; owner_id?: string }) {
  const { data: row, error } = await client
    .from("profiles")
    .select(
      `id, owner_id, organization_id, sector, slug, palette, full_name, title, company, phone, whatsapp,
       whatsapp_message, email, is_published, iban_locked_at, updated_at,
       organizations (id, name, phone, address, maps_url, website),
       profile_blocks (type, data, schema_version, is_visible, position, flagged_terms, updated_at),
       cv_files (uploaded_at), profile_photos (uploaded_at)`,
    )
    .match(filter)
    .order("position", { referencedTable: "profile_blocks" })
    .maybeSingle();
  if (error) throw new Error(`Profil okunamadı: ${error.message}`);
  if (!row) return null;
  const sector = getSector(row.sector);
  if (!sector) throw new Error(`Kayıtlı olmayan sektör: ${row.sector}`);

  const organization = row.organizations && {
    name: row.organizations.name,
    phone: row.organizations.phone,
    address: row.organizations.address,
    mapsUrl: row.organizations.maps_url,
    website: row.organizations.website,
  };
  const version = photoVersion(row.profile_photos);
  const photoHref = version && `/onizleme/${row.id}/foto?v=${version}`;
  return { client, row, sector, organization, photoHref, blocks: editableBlocks(sector, row.profile_blocks, organization) };
}

interface BlockRow {
  type: string;
  data: unknown;
  schema_version: number;
  is_visible: boolean;
  flagged_terms: string[];
}

/** Sektörün bütün blokları: kayıtlı olanlar sırasıyla, hiç eklenmemişler sonda ve kapalı. */
function editableBlocks(sector: SectorDefinition, rows: BlockRow[], organization: OrganizationContent | null): EditableBlock[] {
  const now = new Date();
  const isEmpty = ({ inherit, isEmpty }: AnyBlockDefinition, data: unknown) => isEmpty(organization && inherit ? inherit(data, organization) : data, now);
  const allowed = new Set<string>(sector.allowedBlocks);
  const known = rows.filter((row) => allowed.has(row.type) && blockRegistry.has(row.type));
  const missing = sector.allowedBlocks.filter((type) => !known.some((row) => row.type === type));
  return [
    ...known.map((row) => {
      const definition = blockRegistry.get(row.type)!;
      const data = readBlockData(definition, row.data, row.schema_version)?.data ?? definition.defaults;
      return {
        type: row.type,
        data,
        isEmpty: isEmpty(definition, data),
        isVisible: row.is_visible,
        isStored: true,
        schemaVersion: definition.version,
        flaggedTerms: row.flagged_terms,
      };
    }),
    ...missing.map((type) => {
      const definition = blockRegistry.get(type)!;
      return { type, data: definition.defaults, isEmpty: isEmpty(definition, definition.defaults), isVisible: false, isStored: false, schemaVersion: definition.version, flaggedTerms: [] };
    }),
  ];
}
