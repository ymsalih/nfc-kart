import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { LeadState } from "@/blocks/lead_form/state";
import { loadForEdit } from "@/features/profiles/edit";
import { SectorPage } from "@/sectors/SectorPage";

export const metadata: Metadata = { title: "Önizleme", robots: { index: false } };
export const instant = false;

async function previewLead(): Promise<LeadState> {
  "use server";
  return { status: "success", message: "Bu bir önizleme, numara kaydedilmedi." };
}

/** Yayına alınmamış profilin de sayfası. Yetkiyi loadForEdit denetler. */
export default async function PreviewPage({ params }: PageProps<"/onizleme/[id]">) {
  const profile = await loadForEdit((await params).id);
  if (!profile) notFound();
  const { row, sector, organization, blocks } = profile;
  return (
    <SectorPage
      sector={sector}
      palette={row.palette}
      profile={{
        fullName: row.full_name, title: row.title, company: row.company, phone: row.phone,
        whatsapp: row.whatsapp, whatsappMessage: row.whatsapp_message, email: row.email,
      }}
      organization={organization}
      blocks={blocks.filter((block) => block.isVisible)}
      leadAction={previewLead}
      vcardHref={row.is_published ? `/api/vcard/${row.slug}` : "#"}
      now={new Date()}
    />
  );
}
