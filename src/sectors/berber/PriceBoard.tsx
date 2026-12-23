import { formatDuration } from "@/blocks/services/format";
import type { ServicesData } from "@/blocks/services/schema";
import type { BlockViewProps } from "@/blocks/types";
import { groupByCategory } from "@/lib/group-by-category";
import { formatPrice } from "@/lib/price";

/** Fiyat listesi, eski dükkân tabelası gibi: açık levha, çift çerçeve, noktalı hizalama. */
export function PriceBoard({ data }: BlockViewProps<ServicesData>) {
  return (
    <section aria-label="Fiyat listesi" className="bg-(--board) p-2 text-(--board-ink)">
      <div className="border-2 border-(--board-ink) p-1">
        <div className="border border-(--board-ink) px-4 py-6 sm:px-8 sm:py-8">
          <h2 className="font-display text-center text-5xl leading-none uppercase sm:text-6xl">Fiyat listesi</h2>
          <div className="mt-6 space-y-6">
            {groupByCategory(data.items).map(({ category, items }) => (
              <div key={category}>
                {category && (
                  <h3 className="font-display flex items-center gap-3 text-2xl leading-none uppercase before:h-0.5 before:flex-1 before:bg-current after:h-0.5 after:flex-1 after:bg-current">
                    {category}
                  </h3>
                )}
                <ul className="mt-2">
                  {items.map((item, index) => (
                    <li key={index} className="py-2">
                      <div className="font-display flex items-baseline text-[1.75rem] leading-none uppercase sm:text-3xl">
                        <span className="min-w-0 wrap-break-word">{item.name}</span>
                        {item.price !== null && (
                          <>
                            <span aria-hidden className="mx-2 min-w-6 flex-1 border-b-3 border-dotted border-current" />
                            <span className="shrink-0">{formatPrice(item.price)}</span>
                          </>
                        )}
                      </div>
                      {item.minutes !== null && <p className="mt-0.5 text-sm">{formatDuration(item.minutes)}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
