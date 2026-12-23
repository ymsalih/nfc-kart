import type { Metadata } from "next";
import { requireOwn } from "@/features/profiles/edit";
import { PalettePicker } from "@/features/profiles/PalettePicker";
import { Preview } from "@/features/profiles/Preview";
import { getPalette } from "@/sectors/resolve";
import { PageTitle } from "../../ui";

export const metadata: Metadata = { title: "Görünüm" };

export default async function OwnPalettePage() {
  const { row, sector, blocks } = await requireOwn();
  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_375px]">
      <div className="space-y-6">
        <div className="space-y-2">
          <PageTitle>Görünüm</PageTitle>
          <p className="text-muted-foreground">Bir renk seçin, sayfanıza hemen uygulanır.</p>
        </div>
        <PalettePicker profileId={row.id} value={getPalette(sector, row.palette).id} palettes={sector.palettes} />
      </div>
      <div className="mx-auto w-full max-w-md"><Preview profileId={row.id} version={JSON.stringify([row, blocks])} className="max-lg:h-[70dvh]" /></div>
    </div>
  );
}
