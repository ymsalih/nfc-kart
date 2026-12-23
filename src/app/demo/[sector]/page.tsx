import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { submitDemoLead } from "@/features/leads/actions";
import { getSector, sectorIds } from "@/sectors/registry";
import { SectorPage } from "@/sectors/SectorPage";
import { demoInput } from "./input";

export const ensureStatic = "navigation";
// Buraya site içinden değil karttan gelinir, anlık geçiş denetimi gerekmez.
export const instant = false;

export function generateStaticParams() {
  return sectorIds.map((sector) => ({ sector }));
}

export async function generateMetadata({ params }: PageProps<"/demo/[sector]">): Promise<Metadata> {
  const sector = getSector((await params).sector);
  if (!sector) notFound();
  return { title: `${sector.label} için örnek sayfa`, robots: { index: false } };
}

export default async function DemoPage({ params }: PageProps<"/demo/[sector]">) {
  const sector = getSector((await params).sector);
  if (!sector) notFound();
  return (
    <>
      <p className="bg-white px-4 py-2 text-center font-sans text-sm text-neutral-800">
        Örnek sayfa. Kişi ve bilgiler kurgusaldır.
      </p>
      {/* Örnek duyuruların bitiş tarihi yoktur, o anki saate gerek kalmaz. */}
      <SectorPage
        sector={sector}
        {...demoInput(sector)}
        now={new Date(0)}
        leadAction={submitDemoLead}
        vcardHref={`/demo/${sector.id}/vcard`}
      />
    </>
  );
}
