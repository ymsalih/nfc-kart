import { ChevronDown, Clock } from "lucide-react";
import type { BlockViewProps } from "../types";
import { groupDays } from "./hours";
import { OpenStatus } from "./OpenStatus";
import type { WorkingHoursData } from "./schema";

/** Kapalıyken yalnızca şu anki durum, dokununca bütün hafta. */
export function WorkingHoursView({ data }: BlockViewProps<WorkingHoursData>) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-start gap-4 py-4 [&::-webkit-details-marker]:hidden">
        <Clock aria-hidden className="mt-0.5 size-5 shrink-0 text-(--muted)" strokeWidth={1.75} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-snug text-(--muted)">Çalışma saatleri</span>
          <OpenStatus week={data.days} />
        </span>
        <ChevronDown aria-hidden className="size-5 shrink-0 self-center text-(--muted) group-open:rotate-180" strokeWidth={1.75} />
      </summary>
      <dl className="space-y-2 pb-5 pl-9 text-(--ink)">
        {groupDays(data.days).map((group) => (
          <div key={group.label} className="flex justify-between gap-4">
            <dt>{group.label}</dt>
            <dd>{group.hours}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
