import { ArrowUpRight } from "lucide-react";
import { displayHost } from "@/lib/url";
import type { BlockViewProps } from "../types";
import { BlockSection, externalLinkProps } from "../ui";
import type { ListingLinksData } from "./schema";

export function ListingLinksView({ data, context }: BlockViewProps<ListingLinksData>) {
  if (!context.externalLinks) return null;
  return (
    <BlockSection title="İlanlarım">
      <ul className="border-b border-(--line)">
        {data.links.map((link, index) => (
          <li key={index} className="border-t border-(--line)">
            <a href={link.url} {...externalLinkProps} className="flex min-h-24 items-center gap-4 py-4 text-(--ink)">
              <span className="min-w-0 flex-1">
                <span className="font-display block text-[1.75rem] leading-tight text-balance wrap-break-word sm:text-3xl">{link.title}</span>
                <span className="mt-1 block truncate text-sm text-(--muted)">{displayHost(link.url)}</span>
              </span>
              <span className="grid size-12 shrink-0 place-items-center rounded-(--radius) bg-(--accent) text-(--accent-ink)">
                <ArrowUpRight aria-hidden className="size-5" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </BlockSection>
  );
}
