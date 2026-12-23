import type { Metadata } from "next";
import { createOrganization } from "@/features/organizations/actions";
import { OrganizationForm } from "@/features/organizations/OrganizationForm";
import { requireAdmin } from "@/lib/auth";
import { PageTitle } from "../../../ui";

export const metadata: Metadata = { title: "Yeni organizasyon" };

export default async function NewOrganizationPage() {
  await requireAdmin();
  return (
    <>
      <PageTitle>Yeni organizasyon</PageTitle>
      <OrganizationForm action={createOrganization} submitLabel="Organizasyonu ekle" />
    </>
  );
}
