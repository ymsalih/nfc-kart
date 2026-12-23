import { Globe, Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { socialLabel } from "@/lib/social";
import type { BlockViewProps } from "../types";
import { BlockSection, externalLinkProps } from "../ui";
import { SocialIcon } from "./icons";
import { filledAccounts, type SocialData } from "./schema";

function Item({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <li>
      <a
        href={href}
        {...externalLinkProps}
        className="flex min-h-12 items-center gap-3 rounded-(--radius) border border-(--line) bg-(--surface) px-4 py-2 font-medium text-(--ink)"
      >
        {icon}
        <span className="min-w-0 truncate">{label}</span>
      </a>
    </li>
  );
}

export function SocialView({ data, context }: BlockViewProps<SocialData>) {
  if (!context.externalLinks) return null;
  return (
    <BlockSection title="Beni takip edin">
      <ul className="grid grid-cols-2 gap-2.5">
        {filledAccounts(data).map(({ platform, url }) => (
          <Item key={platform} href={url} icon={<SocialIcon platform={platform} />} label={socialLabel(platform)} />
        ))}
        {data.website && (
          <Item href={data.website} icon={<Globe aria-hidden className="size-5 shrink-0" />} label="Web sitesi" />
        )}
        {data.links.map((link, index) => (
          <Item key={index} href={link.url} icon={<Link2 aria-hidden className="size-5 shrink-0" />} label={link.label} />
        ))}
      </ul>
    </BlockSection>
  );
}
