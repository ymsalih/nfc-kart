import { ArrowUpRight } from "lucide-react";
import { displayHost } from "@/lib/url";
import type { BlockViewProps } from "../types";
import { BlockSection, externalLinkProps } from "../ui";
import type { ListingLinksData } from "./schema";

export function ListingLinksView({ data }: BlockViewProps<ListingLinksData>) {
  const links = [...(data.sahibinden ? [{ title: "Sahibinden ilanlarım", url: data.sahibinden }] : []), ...data.links];
  return (
    <BlockSection title="İlanlarım">
      <ul className="divide-y divide-(--line) border-y border-(--line)">
        {links.map((link, index) => (
          <li key={index}>
            <a href={link.url} {...externalLinkProps} className="flex items-center gap-4 py-4.5 text-(--ink)">
              <span className="min-w-0 flex-1">
                <span className="block text-lg leading-snug font-semibold text-balance wrap-break-word">{link.title}</span>
                <span className="mt-0.5 block truncate text-sm text-(--muted)">{displayHost(link.url)}</span>
              </span>
              <ArrowUpRight aria-hidden className="size-5 shrink-0 text-(--muted)" strokeWidth={1.75} />
            </a>
          </li>
        ))}
      </ul>
    </BlockSection>
  );
}
