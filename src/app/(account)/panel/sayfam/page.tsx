import type { Metadata } from "next";
import { BlockList } from "@/features/profiles/BlockList";
import { requireOwn } from "@/features/profiles/edit";
import { WithPreview } from "@/features/profiles/Preview";
import { PageTitle } from "../../ui";

export const metadata: Metadata = { title: "Sayfam" };

export default async function OwnBlocksPage() {
  const { row, sector, blocks } = await requireOwn();
  return (
    <WithPreview profileId={row.id} version={JSON.stringify([row, blocks])}>
      <div className="space-y-6">
        <div className="space-y-2">
          <PageTitle>Sayfam</PageTitle>
          <p className="text-muted-foreground">
            {row.is_published ? "Kaydettiğiniz değişiklik sayfanızda hemen görünür." : "Sayfanız yayında değil, değişiklikleri şimdilik yalnızca siz görürsünüz."}{" "}
            Boş bölümler sayfada görünmez.
          </p>
        </div>
        <BlockList profileId={row.id} blocks={blocks} requiredTypes={sector.requiredBlocks ?? []} />
      </div>
    </WithPreview>
  );
}
