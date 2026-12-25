import { formatPrice } from "@/lib/price";
import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import { detailLines } from "./details";
import type { PackagesData } from "./schema";

export function PackagesView({ data }: BlockViewProps<PackagesData>) {
  return (
    <BlockSection title="Paketler">
      <ul className="divide-y divide-(--line) border-t border-(--line) text-(--ink)">
        {data.items.map((item, index) => (
          <li key={index} className="py-4.5">
            <div className="flex items-baseline justify-between gap-4 text-lg leading-snug font-semibold">
              <h3 className="min-w-0 wrap-break-word">
                {item.name}
                <span className="ml-2.5 text-sm font-normal whitespace-nowrap text-(--muted)">{item.duration}</span>
              </h3>
              {item.price !== null && <p className="shrink-0">{formatPrice(item.price)}</p>}
            </div>
            <ul className="mt-1 text-(--muted)">
              {detailLines(item.details).map((line, lineIndex) => <li key={lineIndex}>{line}</li>)}
            </ul>
          </li>
        ))}
      </ul>
    </BlockSection>
  );
}
