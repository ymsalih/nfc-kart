import type { BlockViewProps } from "../types";
import { BlockSection, FactList, FactRow } from "../ui";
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
          <FactList>
            {registration.map(([label, value]) => <FactRow key={label} label={label}>{value}</FactRow>)}
          </FactList>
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
          <FactList>
            {mails.map(([label, value]) => (
              // KEP'e yalnızca başka bir KEP hesabından yazılabilir, bu yüzden link değildir.
              <FactRow key={label} label={label}>
                {label === "KEP" ? value : <a href={`mailto:${value}`} className="-my-3 inline-block py-3 underline underline-offset-4">{value}</a>}
              </FactRow>
            ))}
          </FactList>
        </BlockSection>
      )}
    </div>
  );
}
