import { ActionForm, TextAreaField, TextField } from "@/components/form";
import { formatPhone } from "@/lib/phone";
import { allowsExternalLinks, showsEmail } from "@/sectors/resolve";
import { saveDetails } from "./actions";
import type { EditableProfile } from "./edit";

export function DetailsForm({ row, organization, sector }: Pick<EditableProfile, "row" | "organization" | "sector">) {
  if (sector.onlyIban) {
    return (
      <ActionForm action={saveDetails.bind(null, row.id)} submitLabel="Kaydet" className="max-w-md space-y-4">
        <TextField name="full_name" label="Ad soyad" maxLength={80} defaultValue={row.full_name} hint="Kartı okutan kişi bu adı görür, kartın üstünde yazmaz." />
        <TextField name="phone" label="Telefon" type="tel" defaultValue={formatPhone(row.phone ?? "")} hint="Sayfada görünmez. Davet linkini WhatsApp'tan göndermek için." />
        {(["title", "company", "email", "whatsapp", "whatsapp_message"] as const).map((name) => <input key={name} type="hidden" name={name} value={row[name] ?? ""} />)}
      </ActionForm>
    );
  }
  const hasWhatsapp = allowsExternalLinks(sector);
  return (
    <ActionForm action={saveDetails.bind(null, row.id)} submitLabel="Kaydet">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="full_name" label="Ad soyad" maxLength={80} defaultValue={row.full_name} />
        <TextField name="title" label="Unvan" maxLength={80} defaultValue={row.title ?? ""} />
        <TextField
          name="company" label={sector.companyLabel ?? "İşletme adı"} maxLength={120} defaultValue={row.company ?? ""}
          hint={organization ? `Boş bırakılırsa ${organization.name} yazar.` : undefined}
        />
        <TextField
          name="email" label="E-posta" type="email" defaultValue={row.email ?? ""}
          hint={showsEmail(sector) ? "Sayfanızdaki E-posta düğmesi bu adrese yazar." : "Yalnızca rehbere kaydedilen kişi kartında yer alır."}
        />
        <TextField name="phone" label="Telefon" type="tel" defaultValue={formatPhone(row.phone ?? "")} />
        {hasWhatsapp
          ? <TextField name="whatsapp" label="WhatsApp" type="tel" defaultValue={formatPhone(row.whatsapp ?? "")} />
          : <><input type="hidden" name="whatsapp" value="" /><input type="hidden" name="whatsapp_message" value="" /></>}
      </div>
      {hasWhatsapp && (
        <TextAreaField
          name="whatsapp_message" label="Hazır WhatsApp mesajı" rows={2} maxLength={300} defaultValue={row.whatsapp_message ?? ""}
          hint={`Boş bırakılırsa: ${sector.whatsappMessage}`}
        />
      )}
    </ActionForm>
  );
}
