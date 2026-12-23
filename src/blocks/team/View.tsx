import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import type { TeamData } from "./schema";

export function TeamView({ data }: BlockViewProps<TeamData>) {
  return (
    <BlockSection title="Ekip">
      <ul className="border-b border-(--line) text-(--ink)">
        {data.members.map((member, index) => (
          <li key={index} className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-(--line) py-3">
            <span className="min-w-0 font-semibold wrap-break-word">{member.name}</span>
            {member.role && <span className="text-(--muted)">{member.role}</span>}
          </li>
        ))}
      </ul>
    </BlockSection>
  );
}
