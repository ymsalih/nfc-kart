import { formatPrice } from "@/lib/price";
import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import { detailLines } from "./details";
import type { PackagesData } from "./schema";

export function PackagesView({ data }: BlockViewProps<PackagesData>) {
  return (
    <BlockSection title="Paketler">
      <ul className="grid gap-4 sm:grid-cols-2">
        {data.items.map((item, index) => (
          <li key={index} className="rounded-(--radius) border border-(--line) p-5 text-(--ink)">
            <h3 className="text-lg leading-snug font-semibold wrap-break-word">{item.name}</h3>
            <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="text-(--muted)">{item.duration}</span>
              {item.price !== null && <span className="font-semibold tabular-nums">{formatPrice(item.price)}</span>}
            </p>
            {item.details && (
              <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-(--accent)">
                {detailLines(item.details).map((line, lineIndex) => <li key={lineIndex}>{line}</li>)}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </BlockSection>
  );
}
