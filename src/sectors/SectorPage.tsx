import type { ComponentType, CSSProperties } from "react";
import type { RevealIbans } from "@/blocks/iban/state";
import { LEAD_FORM_ID, type LeadAction } from "@/blocks/lead_form/state";
import { type BlockRegistry, blockRegistry } from "@/blocks/registry";
import type { BlockContext, BlockViewProps } from "@/blocks/types";
import { BrandFooter } from "./BrandFooter";
import { CardTemplate } from "./CardTemplate";
import { initials } from "@/lib/initials";
import { posterOf } from "./poster/layers";
import { printNameStyle } from "./print/front";
import { allowsExternalLinks, pageVariables, resolveActions, resolveBlocks, withOrganization } from "./resolve";
import type { ProfileInput, SectorDefinition } from "./types";

interface Props<Type extends string> extends ProfileInput {
  sector: SectorDefinition<Type>;
  leadAction?: LeadAction;
  /** Yalnızca profilin yayında bir IBAN'ı varsa verilir. */
  revealIbans?: RevealIbans;
  /** Yalnızca yüklenmiş bir CV varsa verilir. */
  cvHref?: string;
  /** Yalnızca yüklenmiş bir fotoğraf varsa verilir. */
  photoHref?: string;
  /** Rehbere kaydet düğmesinin adresi. */
  vcardHref?: string;
  now: Date;
  registry?: BlockRegistry;
}

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).format(date);

/** Sektör şablonunu, paleti ve blokları birleştirir. Hangi sektör olduğunu bilmez. */
export function SectorPage<Type extends string>({
  sector, palette, profile, organization, blocks, leadAction, revealIbans, cvHref, photoHref, vcardHref, now, updatedAt, registry = blockRegistry,
}: Props<Type>) {
  const { Template = CardTemplate } = sector;
  const content = withOrganization(profile, organization);
  const externalLinks = allowsExternalLinks(sector);
  const context: BlockContext = {
    externalLinks,
    whatsapp: (externalLinks && content.whatsapp) || undefined,
    leadForm: sector.leadForm && leadAction && { ...sector.leadForm, action: leadAction },
    revealIbans,
    cvHref,
  };
  const resolved = resolveBlocks(sector, blocks, organization, now, registry)
    .filter(({ definition }) => definition.isAvailable?.(context) ?? true);
  const hasLeadForm = resolved.some((b) => b.definition.type === "lead_form");

  // Veri bloğun şemasından geçti, tip bilgisi kayıt sisteminde taşınmaz.
  const overrides: Record<string, ComponentType<BlockViewProps<unknown>> | undefined> =
    sector.blockOverrides ?? {};
  const navLabels: Record<string, string | undefined> = sector.navLabels ?? {};
  // Hesaplar sayfanın ilk bölümüyse kartta bir daha gösterilmez.
  const accountsAt = resolved.findIndex(({ definition }) => definition.accounts);
  const accounts = accountsAt > 0 ? resolved[accountsAt]!.definition.accounts!(resolved[accountsAt]!.data) : [];
  const photo = sector.hasPhoto ? photoHref : undefined;
  const monogram = sector.monogram ? initials(content.fullName) : undefined;

  const footer = [
    sector.showsUpdatedAt && updatedAt && <p key="date" className="text-sm">Son güncelleme: {formatDate(updatedAt)}</p>,
    (sector.policy?.brandFooter ?? true) && <BrandFooter key="brand" />,
  ];

  return (
    <div style={pageVariables(sector, palette) as CSSProperties} className="min-h-dvh bg-(--bg) text-(--ink)">
      <Template
        profile={content}
        actions={resolveActions(sector, content, {
          leadForm: hasLeadForm ? `#${LEAD_FORM_ID}` : null,
          vcard: vcardHref ?? null,
        })}
        blocks={resolved.map(({ definition, data }) => {
          const View = overrides[definition.type] ?? definition.View;
          return { type: definition.type, isRow: definition.isRow, nav: navLabels[definition.type] ?? (definition.nav === false ? undefined : definition.nav ?? definition.label), content: <View data={data} context={context} /> };
        })}
        accounts={accounts}
        leadBlock={sector.leadBlock}
        poster={posterOf(sector, palette, { hasPhoto: Boolean(photo ?? monogram) })}
        nameStyle={printNameStyle(sector)}
        photoHref={photo}
        monogram={monogram}
        footer={footer.some(Boolean) && footer}
      />
    </div>
  );
}
