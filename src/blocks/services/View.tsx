import { groupByCategory } from "@/lib/group-by-category";
import { formatPrice } from "@/lib/price";
import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import { formatDuration } from "./format";
import type { ServicesData } from "./schema";

export function ServicesView({ data, title = "Hizmetler" }: BlockViewProps<ServicesData> & { title?: string }) {
  return (
    <BlockSection title={title}>
      <div className="space-y-6">
        {groupByCategory(data.items).map(({ category, items }) => (
          <div key={category}>
            {category && <h3 className="pb-1 text-sm text-(--muted)">{category}</h3>}
            <ul className="divide-y divide-(--line) border-t border-(--line)">
              {items.map((item, index) => (
                <li key={index} className="flex items-baseline justify-between gap-4 py-3.5 text-(--ink)">
                  <span className="min-w-0 wrap-break-word">
                    {item.name}
                    {item.minutes !== null && <span className="ml-2.5 text-sm whitespace-nowrap text-(--muted)">{formatDuration(item.minutes)}</span>}
                  </span>
                  {item.price !== null && <span className="shrink-0 font-semibold">{formatPrice(item.price)}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </BlockSection>
  );
}
