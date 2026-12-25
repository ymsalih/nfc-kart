import type { CSSProperties } from "react";
import { ListingLinksView } from "@/blocks/listing_links/View";
import { panelClass } from "@/blocks/ui";
import { ActionLinks } from "@/sectors/ActionLinks";
import { ProfileCard } from "@/sectors/ProfileCard";
import { posterOf } from "@/sectors/poster/layers";
import { printNameStyle } from "@/sectors/print/front";
import { pageVariables, resolveActions } from "@/sectors/resolve";
import type { SectorDefinition } from "@/sectors/types";

/** Telefonda açılmış örnek sayfa. Yalnızca resimdir: tıklanmaz, ekran okuyucu okumaz. */
export function PhonePreview({ sector, className = "" }: { sector: SectorDefinition; className?: string }) {
  const { profile, organization, blocks } = sector.demo;
  const links = blocks.find((block) => block.type === "listing_links")?.data as Parameters<typeof ListingLinksView>[0]["data"] | undefined;
  return (
    <div inert aria-hidden="true" style={pageVariables(sector, "") as CSSProperties} className={`w-[21rem] rounded-[3.25rem] bg-[#16181c] p-2.5 ${className}`}>
      <div className="h-[42rem] overflow-hidden rounded-[2.65rem] bg-(--bg) p-2">
        <ProfileCard
          as="p" profile={{ ...profile, company: organization?.name ?? null }} poster={posterOf(sector, "")} nameStyle={printNameStyle(sector)}
          className="min-h-[29rem] rounded-[2.2rem]"
        >
          {/* Telefonda numara düğmede yazmaz, geniş ekrandaki resimde de yazmasın. */}
          <ActionLinks actions={resolveActions(sector, profile, { leadForm: null, vcard: "#" }).map((action) => ({ ...action, detail: undefined }))} />
        </ProfileCard>
        {links && <div className={`mt-2 ${panelClass}`}><ListingLinksView data={links} context={{ externalLinks: true }} /></div>}
      </div>
    </div>
  );
}
