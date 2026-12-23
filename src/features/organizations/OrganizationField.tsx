import { SelectField } from "@/components/form";
import { NativeSelectOption } from "@/components/ui/native-select";

export function OrganizationField({ organizations, value }: { organizations: { id: string; name: string }[]; value?: string | null }) {
  return (
    <SelectField key={value} name="organization_id" label="Organizasyon" defaultValue={value ?? ""} hint="Ad, adres, telefon ve web sitesi boş bırakılan alanlara buradan gelir.">
      <NativeSelectOption value="">Yok</NativeSelectOption>
      {organizations.map((organization) => (
        <NativeSelectOption key={organization.id} value={organization.id}>{organization.name}</NativeSelectOption>
      ))}
    </SelectField>
  );
}
