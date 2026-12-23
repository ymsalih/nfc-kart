import { ArrowUpRight, Check } from "lucide-react";
import { groupByCategory } from "@/lib/group-by-category";
import { formatPrice } from "@/lib/price";
import { displayHost } from "@/lib/url";
import type { BlockViewProps } from "../types";
import { BlockSection, externalLinkProps, secondaryButtonClass } from "../ui";
import { AskForm } from "./AskForm";
import { PRODUCT_FIELD } from "./message";
import type { CatalogData } from "./schema";

type Item = CatalogData["items"][number];

const count = new Intl.NumberFormat("tr-TR");

export function CatalogView({ data, context }: BlockViewProps<CatalogData>) {
  const { whatsapp } = context;
  const list = <ProductList items={data.items} canSelect={Boolean(whatsapp)} />;
  return (
    <BlockSection title="Ürünler">
      {data.items.length > 0 && (whatsapp ? (
        <>
          <p className="mb-5 text-(--muted)">Ürünleri işaretle, fiyatını ve stoğunu WhatsApp&apos;tan sor.</p>
          <AskForm whatsapp={whatsapp}>{list}</AskForm>
        </>
      ) : list)}
      {data.catalogUrl && context.externalLinks && (
        <a href={data.catalogUrl} {...externalLinkProps} className={`${secondaryButtonClass} mt-5`}>
          Kataloğun tamamı
          <span className="font-normal">{displayHost(data.catalogUrl)}</span>
          <ArrowUpRight aria-hidden className="size-5" />
        </a>
      )}
    </BlockSection>
  );
}

function ProductList({ items, canSelect }: { items: Item[]; canSelect: boolean }) {
  return groupByCategory(items).map(({ category, items: products }) => (
    <div key={category} className="mb-7 last:mb-0">
      {category && <h3 className="border-b-2 border-(--ink) pb-1.5 font-semibold">{category}</h3>}
      <ul className="text-(--ink)">
        {products.map((item, index) => (
          <li key={index} className="relative border-b border-(--line)">
            {/* Kutu bütün satırı kaplar: satırın neresine dokunulursa dokunulsun işaretlenir. */}
            {canSelect && (
              <input
                type="checkbox" name={PRODUCT_FIELD} value={item.name} aria-label={item.name}
                className="peer absolute inset-0 size-full scroll-mb-24 cursor-pointer appearance-none checked:bg-(--surface)"
              />
            )}
            {canSelect && (
              <span aria-hidden className="pointer-events-none absolute top-3.5 left-2 grid size-5 place-items-center border-2 border-(--field-line) text-transparent peer-checked:border-(--accent) peer-checked:bg-(--accent) peer-checked:text-(--accent-ink)">
                <Check className="size-4" strokeWidth={3} />
              </span>
            )}
            <Product item={item} className={`pointer-events-none relative ${canSelect ? "pr-2 pl-10" : ""}`} />
          </li>
        ))}
      </ul>
    </div>
  ));
}

/** Telefonda ad üstte, sayılar altında üç sütun. Geniş ekranda tek satır. Sütunlar bütün satırlarda hizalı. */
function Product({ item, className }: { item: Item; className: string }) {
  return (
    <div className={`grid min-h-12 grid-cols-[4.75rem_minmax(0,1fr)_auto] items-baseline gap-x-2 gap-y-1 py-3 md:grid-cols-[minmax(0,1fr)_7rem_8.5rem_8.5rem] ${className}`}>
      <p className="col-span-3 leading-snug font-medium wrap-break-word md:col-span-1">{item.name}</p>
      <p className="font-mono text-xs md:text-[0.8125rem]">{item.packSize !== null && `${count.format(item.packSize)}/koli`}</p>
      <p className="font-mono text-xs wrap-break-word md:text-[0.8125rem]">{item.minOrder && `en az ${item.minOrder}`}</p>
      <p className="text-right font-mono text-xs md:text-[0.8125rem] font-medium">
        {item.price !== null && <>{formatPrice(item.price)}<span className="font-normal">/adet</span></>}
      </p>
    </div>
  );
}
