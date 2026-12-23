import type { Metadata } from "next";
import { DetailsForm } from "@/features/profiles/DetailsForm";
import { requireOwn } from "@/features/profiles/edit";
import { PageTitle } from "../../ui";

export const metadata: Metadata = { title: "Bilgilerim" };

export default async function OwnDetailsPage() {
  const { row, organization, sector } = await requireOwn();
  return (
    <>
      <PageTitle>Bilgilerim</PageTitle>
      <div className="max-w-2xl"><DetailsForm row={row} organization={organization} sector={sector} /></div>
    </>
  );
}
