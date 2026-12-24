import type { Metadata } from "next";
import { DetailsForm } from "@/features/profiles/DetailsForm";
import { requireOwn } from "@/features/profiles/edit";
import { PhotoForm } from "@/features/photo/PhotoForm";
import { PageTitle, Section } from "../../ui";

export const metadata: Metadata = { title: "Bilgilerim" };

export default async function OwnDetailsPage() {
  const { row, organization, sector, photoHref } = await requireOwn();
  return (
    <>
      <PageTitle>Bilgilerim</PageTitle>
      <div className="max-w-2xl"><DetailsForm row={row} organization={organization} sector={sector} /></div>
      {sector.hasPhoto && <Section title="Fotoğraf"><PhotoForm profileId={row.id} photoHref={photoHref} /></Section>}
    </>
  );
}
