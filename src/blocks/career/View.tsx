import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import type { CareerData } from "./schema";

export function CareerView({ data }: BlockViewProps<CareerData>) {
  const lists = [["İş", data.jobs], ["Eğitim", data.schools]] as const;
  return (
    <div className="space-y-12">
      {lists.map(([title, items]) => items.length > 0 && (
        <BlockSection key={title} title={title}>
          <ul className="divide-y divide-(--line) border-y border-(--line)">
            {items.map(({ place, detail, years }, index) => (
              <li key={index} className="py-3.5 leading-snug">
                <p className="font-semibold text-(--ink) wrap-break-word">{place}</p>
                {detail && <p className="mt-0.5 text-(--ink) wrap-break-word">{detail}</p>}
                {years && <p className="mt-0.5 text-sm text-(--muted) wrap-break-word">{years}</p>}
              </li>
            ))}
          </ul>
        </BlockSection>
      ))}
    </div>
  );
}
