import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import type { CompanyInfoData } from "./schema";

export function CompanyInfoView({ data }: BlockViewProps<CompanyInfoData>) {
  const rows = [
    ["Ticari unvan", data.legalName],
    ["Vergi dairesi", data.taxOffice],
    ["Vergi numarası", data.taxNumber],
    ["Sevkiyat bölgeleri", data.regions],
  ].filter(([, value]) => value);
  return (
    <BlockSection title="Firma bilgileri">
      <dl className="divide-y divide-(--line) border-y border-(--line) text-(--ink)">
        {rows.map(([label, value]) => (
          <div key={label} className="py-3.5">
            <dt className="text-sm text-(--muted)">{label}</dt>
            <dd className="mt-0.5 whitespace-pre-line wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
    </BlockSection>
  );
}
