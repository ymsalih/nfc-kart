import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { RevealIbansResult } from "@/blocks/iban/state";
import type { LeadState } from "@/blocks/lead_form/state";
import { listBankAccounts } from "@/features/bank-accounts/queries";
import { loadForEdit } from "@/features/profiles/edit";
import { latestUpdate } from "@/features/profiles/latest-update";
import { SectorPage } from "@/sectors/SectorPage";

export const metadata: Metadata = { title: "Önizleme", robots: { index: false } };
export const instant = false;

async function previewLead(): Promise<LeadState> {
  "use server";
  return { status: "success", message: "Bu bir önizleme, numara kaydedilmedi." };
}

/** Yayında olmayan sayfada da çalışır: kart sahibi ve yönetici IBAN kayıtlarını zaten görür. */
async function previewIbans(id: string): Promise<RevealIbansResult> {
  "use server";
  const profile = await loadForEdit(id);
  if (!profile) return { ok: false, message: "Bu sayfa artık yok." };
  const accounts = await listBankAccounts(profile);
  return { ok: true, accounts: accounts.map((account) => ({ iban: account.iban, holderName: account.holder_name, bankName: account.bank_name })) };
}

/** Yayına alınmamış profilin de sayfası. Yetkiyi loadForEdit denetler. */
export default async function PreviewPage({ params }: PageProps<"/onizleme/[id]">) {
  const profile = await loadForEdit((await params).id);
  if (!profile) notFound();
  const { row, sector, organization, blocks, photoHref } = profile;
  const hasIban = !row.iban_locked_at && (await listBankAccounts(profile)).length > 0;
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
      revealIbans={hasIban ? previewIbans.bind(null, row.id) : undefined}
      cvHref={row.cv_files ? `/onizleme/${row.id}/cv` : undefined}
      photoHref={photoHref ?? undefined}
      vcardHref={row.is_published ? `/api/vcard/${row.slug}` : "#"}
      now={new Date()}
      updatedAt={latestUpdate(row, row.profile_blocks)}
    />
  );
}
