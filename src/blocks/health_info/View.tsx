import type { BlockViewProps } from "../types";
import { BlockSection, FactList, FactRow } from "../ui";
import type { HealthInfoData } from "./schema";

const lines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);

export function HealthInfoView({ data }: BlockViewProps<HealthInfoData>) {
  const facts = ([
    ["Uzmanlık", data.specialty],
    ["Yan dal", data.subspecialty],
    ["Akademik unvan", data.academicTitle],
    ["Üniversite", data.university],
    ["Yabancı dil", data.languages],
  ] as const).filter(([, value]) => value);
  const lists = ([["Eğitim ve belgeler", lines(data.trainings)], ["Üyelikler", lines(data.memberships)]] as const).filter(([, items]) => items.length);
  return (
    <div className="flex flex-col gap-10">
      {facts.length > 0 && (
        <BlockSection title="Meslek bilgileri">
          <FactList>{facts.map(([label, value]) => <FactRow key={label} label={label}>{value}</FactRow>)}</FactList>
        </BlockSection>
      )}
      {lists.map(([title, items]) => (
        <BlockSection key={title} title={title}>
          <ul className="divide-y divide-(--line) border-y border-(--line)">
            {items.map((item, index) => <li key={index} className="py-3 leading-snug text-(--ink) wrap-anywhere">{item}</li>)}
          </ul>
        </BlockSection>
      ))}
    </div>
  );
}
