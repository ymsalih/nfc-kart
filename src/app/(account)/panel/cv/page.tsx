import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CvForm } from "@/features/cv/CvForm";
import { requireOwn } from "@/features/profiles/edit";
import { PageTitle, TextLink } from "../../ui";

export const metadata: Metadata = { title: "CV" };

export default async function OwnCvPage() {
  const { row, sector, blocks } = await requireOwn();
  if (!sector.allowedBlocks.includes("cv")) redirect("/panel");
  const isBlockVisible = blocks.some((block) => block.type === "cv" && block.isVisible);
  return (
    <>
      <div className="space-y-2">
        <PageTitle>CV</PageTitle>
        <p className="max-w-xl text-muted-foreground">Kartınızı okutan kişi sayfanızdaki &quot;CV&apos;yi aç&quot; düğmesiyle görür. Yeni dosya eskisinin yerine geçer.</p>
      </div>
      {!isBlockVisible && (
        <p className="max-w-xl">CV bölümü sayfanızda kapalı. <TextLink href="/panel/sayfam">Sayfam bölümünden açın</TextLink></p>
      )}
      <CvForm profileId={row.id} uploadedAt={row.cv_files?.uploaded_at ?? null} />
    </>
  );
}
