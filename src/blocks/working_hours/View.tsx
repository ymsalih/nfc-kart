import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import { groupDays } from "./hours";
import { OpenStatus } from "./OpenStatus";
import type { WorkingHoursData } from "./schema";

export function WorkingHoursView({ data }: BlockViewProps<WorkingHoursData>) {
  return (
    <BlockSection title="Çalışma saatleri">
      <OpenStatus week={data.days} />
      <dl className="mt-3 max-w-sm text-(--ink)">
        {groupDays(data.days).map((group) => (
          <div key={group.label} className="flex justify-between gap-4 border-t border-(--line) py-2.5">
            <dt>{group.label}</dt>
            <dd className="tabular-nums">{group.hours}</dd>
          </div>
        ))}
      </dl>
    </BlockSection>
  );
}
