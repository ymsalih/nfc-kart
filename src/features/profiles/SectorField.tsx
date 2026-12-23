import { SelectField } from "@/components/form";
import { NativeSelectOption } from "@/components/ui/native-select";
import { getSector, sectorIds } from "@/sectors/registry";

export function SectorField({ hint }: { hint?: string }) {
  return (
    <SelectField name="sector" label="Sektör" hint={hint} defaultValue={sectorIds[0]}>
      {sectorIds.map((id) => <NativeSelectOption key={id} value={id}>{getSector(id)!.label}</NativeSelectOption>)}
    </SelectField>
  );
}
