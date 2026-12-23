import { formatDuration } from "@/blocks/services/format";
import type { ServicesData } from "@/blocks/services/schema";
import type { BlockViewProps } from "@/blocks/types";
import { groupByCategory } from "@/lib/group-by-category";
import { formatPrice } from "@/lib/price";

/** Kategorilere ayrılmış ince menü. Geniş ekranda kategoriler iki sütuna dağılır, bölünmez. */
export function ServiceMenu({ data }: BlockViewProps<ServicesData>) {
  return (
    <section aria-label="Hizmet menüsü">
      <h2 className="font-display text-center text-4xl leading-tight sm:text-5xl">Hizmetler</h2>
      <div className="mt-8 gap-x-20 lg:columns-2">
        {groupByCategory(data.items).map(({ category, items }) => (
          <div key={category} className="mb-10 break-inside-avoid">
            {category && <h3 className="font-display border-b border-(--accent) pb-2 text-[1.7rem] leading-tight text-(--accent)">{category}</h3>}
            <ul>
              {items.map((item, index) => (
                <li key={index} className="flex items-baseline justify-between gap-6 border-b border-(--line) py-3.5">
                  <span className="min-w-0 wrap-break-word">
                    {item.name}
                    {item.minutes !== null && <span className="ml-2 text-sm whitespace-nowrap text-(--muted)">{formatDuration(item.minutes)}</span>}
                  </span>
                  {item.price !== null && <span className="shrink-0 tabular-nums">{formatPrice(item.price)}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
