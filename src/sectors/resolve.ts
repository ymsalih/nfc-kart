import { readBlockData } from "@/blocks/read";
import { type BlockRegistry, blockRegistry } from "@/blocks/registry";
import type { AnyBlockDefinition, OrganizationContent } from "@/blocks/types";
import { formatPhone, whatsappUrl } from "@/lib/phone";
import type { ColorOf, Palette, ProfileAction, ProfileContent, SectorDefinition, StoredBlock } from "./types";

export function getPalette(sector: Pick<SectorDefinition, "palettes">, id: string): Palette {
  return sector.palettes.find((palette) => palette.id === id) ?? sector.palettes[0];
}

/** CSS değişkeni okuyamayan görsel üreticileri için paletin hex değerleri. */
export function colorsOf(sector: Pick<SectorDefinition, "palettes">, id: string): ColorOf {
  const { variables } = getPalette(sector, id);
  return (name) => {
    const value = variables[name];
    if (!value) throw new Error(`Palette "${name}" rengi yok`);
    return value;
  };
}

export const allowsExternalLinks = (sector: Pick<SectorDefinition, "policy">) => sector.policy?.externalLinks ?? true;

export const showsEmail = (sector: Pick<SectorDefinition, "primaryAction" | "showsEmail">) => sector.primaryAction === "email" || Boolean(sector.showsEmail);

/** "Ayşe Nur Işık" → "AI" */
export function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words.at(-1) : ""].map((word) => Array.from(word ?? "")[0] ?? "").join("").toLocaleUpperCase("tr-TR");
}

/** Sayfada gösterilecek bloklar: sektöre izinli, tanınan, verisi sağlam ve dolu olanlar. */
export function resolveBlocks<Type extends string>(
  sector: Pick<SectorDefinition<Type>, "allowedBlocks">,
  stored: StoredBlock[],
  organization: OrganizationContent | null,
  now: Date,
  registry: BlockRegistry = blockRegistry,
): { definition: AnyBlockDefinition; data: unknown }[] {
  const allowed = new Set<string>(sector.allowedBlocks);
  return stored.flatMap((block) => {
    const definition = registry.get(block.type);
    if (!definition || !allowed.has(block.type)) return [];

    const read = readBlockData(definition, block.data, block.schemaVersion);
    if (!read) return [];
    const data =
      organization && definition.inherit ? definition.inherit(read.data, organization) : read.data;
    return definition.isEmpty(data, now) ? [] : [{ definition, data }];
  });
}

/** Ofis bilgisi yalnızca kişinin boş bıraktığı alanları doldurur. */
export function withOrganization(
  profile: ProfileContent,
  organization: OrganizationContent | null,
): ProfileContent {
  if (!organization) return profile;
  return {
    ...profile,
    company: profile.company || organization.name,
    phone: profile.phone || organization.phone,
  };
}

export function resolveActions<Type extends string>(
  sector: Pick<SectorDefinition<Type>, "primaryAction" | "whatsappMessage" | "policy" | "showsEmail">,
  profile: ProfileContent,
  hrefs: { leadForm: string | null; vcard: string | null },
): ProfileAction[] {
  const actions: Omit<ProfileAction, "isPrimary">[] = [];
  if (profile.whatsapp && allowsExternalLinks(sector)) {
    const message = profile.whatsappMessage || sector.whatsappMessage;
    actions.push({ kind: "whatsapp", label: "WhatsApp", href: whatsappUrl(profile.whatsapp, message) });
  }
  if (profile.phone) {
    actions.push({ kind: "call", label: "Ara", detail: formatPhone(profile.phone), href: `tel:${profile.phone}` });
  }
  if (showsEmail(sector) && profile.email) {
    actions.push({ kind: "email", label: "E-posta", href: `mailto:${profile.email}` });
  }
  if (sector.primaryAction === "lead" && hrefs.leadForm) {
    actions.unshift({ kind: "lead", label: "Numara bırak", href: hrefs.leadForm });
  }
  if (hrefs.vcard) actions.push({ kind: "save", label: "Rehbere kaydet", href: hrefs.vcard });
  const primary = actions.find((action) => action.kind === sector.primaryAction) ?? actions[0];
  return actions
    .map((action) => ({ ...action, isPrimary: action === primary }))
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
}

/** Paylaşım başlığı ve açıklaması. Telefon bilerek yazılmaz. */
export function shareText(profile: ProfileContent): { title: string; description: string } {
  return {
    title: profile.fullName,
    description: [profile.title, profile.company].filter(Boolean).join(", "),
  };
}
