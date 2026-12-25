import { Globe, Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { SocialIcon } from "@/blocks/social/icons";
import { filledAccounts, type SocialData } from "@/blocks/social/schema";
import type { BlockViewProps } from "@/blocks/types";
import { BlockSection, externalLinkProps } from "@/blocks/ui";
import { accountName, socialLabel } from "@/lib/social";
import { displayHost } from "@/lib/url";

function Tile({ href, icon, label, detail }: { href: string; icon: ReactNode; label: string; detail: string | null }) {
  return (
    // Tek kalan kutu satırı doldurur.
    <li className="min-w-0 min-[22rem]:last:odd:col-span-2">
      <a href={href} {...externalLinkProps} className="flex h-full items-center gap-2.5 rounded-[1.25rem] bg-(--surface) p-3 sm:gap-3 sm:p-3.5 text-(--ink)">
        <span className="grid size-9 shrink-0 place-content-center rounded-full bg-(--accent) sm:size-10 text-(--accent-ink)">{icon}</span>
        <span className="min-w-0">
          <span className="block truncate leading-snug font-semibold">{label}</span>
          {detail && <span className="block truncate text-sm leading-snug text-(--muted)">{detail}</span>}
        </span>
      </a>
    </li>
  );
}

/** Sosyal medya bölümünün iletişim sayfalarındaki hali: ikili kutular, kullanıcı adıyla. */
export function SocialTiles({ data }: BlockViewProps<SocialData>) {
  return (
    <BlockSection title="Sosyal medya">
      <ul className="grid grid-cols-2 gap-2 max-[22rem]:grid-cols-1">
        {filledAccounts(data).map(({ platform, url }) => (
          <Tile key={platform} href={url} icon={<SocialIcon platform={platform} />} label={socialLabel(platform)} detail={accountName(url)} />
        ))}
        {data.website && <Tile href={data.website} icon={<Globe aria-hidden className="size-5" />} label="Web sitesi" detail={displayHost(data.website)} />}
        {data.links.map((link, index) => (
          <Tile key={index} href={link.url} icon={<Link2 aria-hidden className="size-5" />} label={link.label} detail={displayHost(link.url)} />
        ))}
      </ul>
    </BlockSection>
  );
}
