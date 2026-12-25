import { readBlockData } from "@/blocks/read";
import { type BlockRegistry, blockRegistry } from "@/blocks/registry";
import type { AnyBlockDefinition, OrganizationContent } from "@/blocks/types";
import { contrastRatio } from "@/lib/contrast";
import { formatPhone, whatsappUrl } from "@/lib/phone";
import { mix } from "./palette";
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

/** Basılı kartın renkleri. Verilmeyen renk paletten gelir. */
export function cardColorsOf(sector: Pick<SectorDefinition, "palettes" | "print">, id: string): ColorOf & { has: (name: string) => boolean } {
  const pageColor = colorsOf(sector, id);
  const overrides = sector.print?.colors?.[getPalette(sector, id).id] ?? {};
  return Object.assign((name: string) => overrides[name] ?? pageColor(name), { has: (name: string) => name in overrides });
}

/** Sayfanın CSS değişkenleri: gövde paletten, üstteki kart basılı kartın renklerinden. */
export function pageVariables(sector: Pick<SectorDefinition, "palettes" | "print">, id: string): Record<`--${string}`, string> {
  const color = cardColorsOf(sector, id);
  const own = (name: string, fallback: string) => (color.has(name) ? color(name) : fallback);
  const [card, ink] = [own("page", color("card")), color("card-ink")];
  const name = own("name", ink);
  // Asıl düğme kartın metal ya da canlı rengindedir; üstündeki yazı okunmuyorsa kartın yazı rengine döner.
  const action = [own("action", name), ink].find((value) => contrastRatio(value, card) >= 4.5 || contrastRatio(value, "#ffffff") >= 4.5) ?? ink;
  const actionInk = contrastRatio(action, card) >= 4.5 ? card : "#ffffff";
  // Sayfanın zemini kartın tonundadır: metal varsa metalden, yoksa kartın kendisinden.
  const metal = sector.print?.colors && color.has("metal") ? color("metal") : getPalette(sector, id).variables.metal;
  const hue = own("tint", metal ?? card);
  const isLight = contrastRatio(hue, "#ffffff") < 1.6;
  const paper = isLight ? mix(hue, "#ffffff", 0.35) : mix("#ffffff", hue, metal || color.has("tint") ? 0.17 : 0.09);
  // Simgeler beyaz panoda da seçilsin diye canlı renk gerektiği kadar koyulaşır (WCAG 1.4.11).
  const vivid = own("teal", own("line", action));
  const tone = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map((amount) => mix(vivid, "#000000", amount)).find((value) => contrastRatio(value, mix("#ffffff", value, 0.1)) >= 3.2) ?? ink;
  const variables = {
    ...getPalette(sector, id).variables,
    bg: paper, panel: "#ffffff", tone,
    card, "card-ink": ink, "card-muted": color("card-muted"), "card-line": mix(card, ink, 0.34), "card-name": name, "card-action": action, "card-action-ink": actionInk,
  };
  return Object.fromEntries(Object.entries(variables).map(([key, value]) => [`--${key}`, value]));
}

export const allowsExternalLinks = (sector: Pick<SectorDefinition, "policy">) => sector.policy?.externalLinks ?? true;

export const showsEmail = (sector: Pick<SectorDefinition, "primaryAction" | "showsEmail">) => sector.primaryAction === "email" || Boolean(sector.showsEmail);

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
export function shareText({ onlyIban }: Pick<SectorDefinition, "onlyIban">, profile: ProfileContent): { title: string; description: string } {
  return {
    title: profile.fullName,
    description: onlyIban ? "IBAN" : [profile.title, profile.company].filter(Boolean).join(", "),
  };
}
