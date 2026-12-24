import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import type { LawyerInfoData } from "./schema";

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date));

/** Yalnızca bilgi: meslek kuralları nedeniyle vurgu, simge ve dış link yok. */
export function LawyerInfoView({ data }: BlockViewProps<LawyerInfoData>) {
  const areas = data.areas.split("\n").map((area) => area.trim()).filter(Boolean);
  const registration = ([
    ["Akademik unvan", data.academicTitle],
    ["Baro", data.barAssociation],
    ["Baro sicil numarası", data.barNumber],
    ["TBB sicil numarası", data.unionNumber],
    ["Mesleğe başlama", data.startedOn && formatDate(data.startedOn)],
    ["Üniversite", data.university],
    ["Yabancı dil", data.languages],
  ] as const).filter(([, value]) => value);
  const mails = [["E-posta", data.email], ["KEP", data.kep]].filter(([, value]) => value) as [string, string][];
  return (
    <div className="flex flex-col gap-10">
      {registration.length > 0 && (
        <BlockSection title="Meslek bilgileri">
          <dl>
            {registration.map(([label, value]) => <Row key={label} label={label}>{value}</Row>)}
          </dl>
        </BlockSection>
      )}
      {areas.length > 0 && (
        <BlockSection title="Faaliyet alanları">
          <ul className="gap-x-8 leading-relaxed text-(--ink) sm:columns-2">
            {areas.map((area) => <li key={area} className="break-inside-avoid py-1">{area}</li>)}
          </ul>
        </BlockSection>
      )}
      {mails.length > 0 && (
        <BlockSection title="Yazışma">
          <dl>
            {mails.map(([label, value]) => (
              // KEP'e yalnızca başka bir KEP hesabından yazılabilir, bu yüzden link değildir.
              <Row key={label} label={label}>
                {label === "KEP" ? value : <a href={`mailto:${value}`} className="-my-3 inline-block py-3 underline underline-offset-4">{value}</a>}
              </Row>
            ))}
          </dl>
        </BlockSection>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-2 sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-(--muted)">{label}</dt>
      <dd className="wrap-anywhere text-(--ink)">{children}</dd>
    </div>
  );
}
