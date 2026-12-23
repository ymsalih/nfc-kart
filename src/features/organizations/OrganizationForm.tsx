import { ActionForm, TextAreaField, TextField } from "@/components/form";
import type { ActionResult } from "@/lib/action-result";
import { formatPhone } from "@/lib/phone";

interface Values { name: string; phone: string | null; address: string | null; maps_url: string | null; website: string | null }

export function OrganizationForm({ action, submitLabel, values }: {
  action: (formData: FormData) => Promise<ActionResult>; submitLabel: string; values?: Values;
}) {
  return (
    <ActionForm action={action} submitLabel={submitLabel} className="max-w-md space-y-4">
      <TextField name="name" label="Ad" maxLength={120} defaultValue={values?.name} />
      <TextAreaField name="address" label="Adres" rows={3} maxLength={300} defaultValue={values?.address ?? ""} />
      <TextField name="maps_url" label="Harita linki" inputMode="url" defaultValue={values?.maps_url ?? ""} hint="Boş bırakılırsa yol tarifi adrese göre açılır." />
      <TextField name="phone" label="Telefon" type="tel" defaultValue={formatPhone(values?.phone ?? "")} />
      <TextField name="website" label="Web sitesi" inputMode="url" defaultValue={values?.website ?? ""} />
    </ActionForm>
  );
}
