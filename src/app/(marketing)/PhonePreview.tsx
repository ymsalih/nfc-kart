import { ListingLinksView } from "@/blocks/listing_links/View";
import { ActionLinks } from "@/sectors/ActionLinks";
import { ProfileCard } from "@/sectors/ProfileCard";
import { resolveActions } from "@/sectors/resolve";
import type { SectorDefinition } from "@/sectors/types";
import { cardVariables } from "./SectorCard";

/** Telefonda açılmış örnek sayfa. Yalnızca resimdir: tıklanmaz, ekran okuyucu okumaz. */
export function PhonePreview({ sector, className = "" }: { sector: SectorDefinition; className?: string }) {
  const { profile, organization, blocks } = sector.demo;
  const links = blocks.find((block) => block.type === "listing_links")?.data as Parameters<typeof ListingLinksView>[0]["data"] | undefined;
  return (
    <div inert aria-hidden="true" style={cardVariables(sector)} className={`w-[21rem] rounded-[3.25rem] bg-[#16181c] p-2.5 ${className}`}>
      <div className="h-[42rem] overflow-hidden rounded-[2.65rem] bg-white p-2">
        <ProfileCard
          as="p" profile={{ ...profile, company: organization?.name ?? null }} Motif={sector.Motif} nameStyle={sector.nameStyle}
          className="min-h-[29rem] rounded-[2.2rem] p-5"
        >
          <ActionLinks actions={resolveActions(sector, profile, { leadForm: null, vcard: "#" })} />
        </ProfileCard>
        <div className="px-4 pt-7">{links && <ListingLinksView data={links} context={{ externalLinks: true }} />}</div>
      </div>
    </div>
  );
}
