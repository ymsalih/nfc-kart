import type { Metadata } from "next";
import { ActionForm, TextField } from "@/components/form";
import { OrganizationField } from "@/features/organizations/OrganizationField";
import { listOrganizations } from "@/features/organizations/queries";
import { createProfile } from "@/features/profiles/actions";
import { SectorField } from "@/features/profiles/SectorField";
import { PageTitle } from "../../../ui";

export const metadata: Metadata = { title: "Yeni profil" };

export default async function NewProfilePage() {
  const organizations = await listOrganizations();
  return (
    <>
      <PageTitle>Yeni profil</PageTitle>
      <ActionForm action={createProfile} submitLabel="Profili aç" className="max-w-md space-y-4">
        <SectorField hint="Sonradan değiştirilemez. Sayfanın bölümleri sektöre göre gelir." />
        <TextField name="full_name" label="Ad soyad" maxLength={80} />
        <TextField name="title" label="Unvan" maxLength={80} />
        <TextField name="phone" label="Telefon" type="tel" hint="WhatsApp için de bu numara kullanılır, sonra değiştirebilirsiniz." />
        <TextField name="email" label="E-posta" type="email" />
        <OrganizationField organizations={organizations} />
      </ActionForm>
    </>
  );
}
