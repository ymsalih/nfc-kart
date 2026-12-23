import { groupByCategory } from "@/lib/group-by-category";
import { formatPrice } from "@/lib/price";
import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import { formatDuration } from "./format";
import type { ServicesData } from "./schema";

export function ServicesView({ data }: BlockViewProps<ServicesData>) {
  return (
    <BlockSection title="Hizmetler">
      <div className="space-y-6">
        {groupByCategory(data.items).map(({ category, items }) => (
          <div key={category}>
            {category && <h3 className="mb-1 font-semibold text-(--ink)">{category}</h3>}
            <ul className="border-b border-(--line)">
              {items.map((item, index) => (
                <li key={index} className="flex items-baseline justify-between gap-4 border-t border-(--line) py-3 text-(--ink)">
                  <span className="min-w-0 wrap-break-word">
                    {item.name}
                    {item.minutes !== null && <span className="block text-sm text-(--muted)">{formatDuration(item.minutes)}</span>}
                  </span>
                  {item.price !== null && <span className="shrink-0 font-semibold tabular-nums">{formatPrice(item.price)}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </BlockSection>
  );
}
