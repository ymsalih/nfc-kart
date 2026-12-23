import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { saveOrganization } from "@/features/organizations/actions";
import { ImportPeople } from "@/features/organizations/ImportPeople";
import { OrganizationForm } from "@/features/organizations/OrganizationForm";
import { getOrganization } from "@/features/organizations/queries";
import { SectorField } from "@/features/profiles/SectorField";
import { PageTitle, Section, TextLink } from "../../../ui";

export const metadata: Metadata = { title: "Organizasyon" };

export default async function OrganizationPage({ params }: PageProps<"/yonetim/organizasyonlar/[id]">) {
  const organization = await getOrganization((await params).id);
  if (!organization) notFound();
  const { id, name, profiles } = organization;
  return (
    <>
      <PageTitle>{name}</PageTitle>
      <Section title="Kişiler">
        {profiles.length ? (
          <ul className="max-w-2xl divide-y border-y">
            {profiles.map((profile) => (
              <li key={profile.id} className="flex items-center justify-between gap-4 py-2">
                <span>
                  <TextLink href={`/yonetim/profiller/${profile.id}`}>{profile.full_name}</TextLink>
                  {profile.title && <span className="block text-sm text-muted-foreground">{profile.title}</span>}
                </span>
                <Badge variant={profile.is_published ? "default" : "outline"}>{profile.is_published ? "Yayında" : "Taslak"}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">Bu organizasyonda henüz kimse yok.</p>
        )}
      </Section>
      <Section title="Listeden kişi ekle" description="Önce liste gösterilir, siz onaylayınca kaydedilir.">
        <ImportPeople organizationId={id}><SectorField /></ImportPeople>
      </Section>
      <Section title="Ortak bilgiler" description="Kişinin kendi sayfasında boş bıraktığı alanlarda bu bilgiler görünür.">
        <OrganizationForm action={saveOrganization.bind(null, id)} submitLabel="Kaydet" values={organization} />
      </Section>
    </>
  );
}
