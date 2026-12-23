import { detailLines } from "@/blocks/packages/details";
import type { PackagesData } from "@/blocks/packages/schema";
import type { BlockViewProps } from "@/blocks/types";
import { formatPrice } from "@/lib/price";

/** Paketler yan yana, satırları hizalı: süre, fiyat ve içerik karşılaştırılabilsin. Sığmazsa yana kayar. */
export function PackageBoard({ data }: BlockViewProps<PackagesData>) {
  return (
    <section aria-label="Paketler">
      <h2 className="font-display text-4xl leading-none">Paketler</h2>
      <div role="region" aria-label="Paket karşılaştırması" tabIndex={0} className="-mx-5 mt-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <ul className="grid min-w-full auto-cols-[minmax(9.25rem,1fr)] grid-flow-col grid-rows-[auto_auto_auto_1fr] gap-x-3">
          {data.items.map((item, index) => (
            <li key={index} className="row-span-4 grid grid-rows-subgrid border-t-6 border-(--accent) bg-(--surface) p-4">
              <h3 className="text-lg leading-tight font-semibold wrap-break-word">{item.name}</h3>
              <p className="mt-1 text-(--muted)">{item.duration}</p>
              <p className="font-display mt-3 text-3xl leading-none">{item.price !== null && formatPrice(item.price)}</p>
              <ul className="mt-4 space-y-2 leading-snug">
                {detailLines(item.details).map((line, lineIndex) => (
                  <li key={lineIndex} className="border-t border-(--line) pt-2">{line}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
