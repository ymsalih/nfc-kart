import { ChevronRight, Globe, Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { socialLabel } from "@/lib/social";
import { SocialIcon } from "../social/icons";
import type { BlockViewProps } from "../types";
import { BlockSection, externalLinkProps } from "../ui";
import { filledAccounts, type LinksData, shortUrl } from "./schema";

function Item({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <li>
      <a href={href} {...externalLinkProps} className="flex items-center gap-4 py-3.5 text-(--ink)">
        <span className="grid size-11 shrink-0 place-content-center rounded-full bg-(--surface) text-(--accent)">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-semibold wrap-break-word">{label}</span>
          <span className="block truncate text-sm leading-snug text-(--muted)">{shortUrl(href)}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-(--muted)" strokeWidth={1.75} />
      </a>
    </li>
  );
}

export function LinksView({ data }: BlockViewProps<LinksData>) {
  return (
    <BlockSection title="Bağlantılar">
      <ul className="divide-y divide-(--line) border-y border-(--line)">
        {filledAccounts(data).map(({ platform, url }) => (
          <Item key={platform} href={url} icon={<SocialIcon platform={platform} />} label={socialLabel(platform)} />
        ))}
        {data.website && <Item href={data.website} icon={<Globe aria-hidden className="size-5" />} label="Web sitesi" />}
        {data.links.map((link, index) => (
          <Item key={index} href={link.url} icon={<Link2 aria-hidden className="size-5" />} label={link.label} />
        ))}
      </ul>
    </BlockSection>
  );
}
