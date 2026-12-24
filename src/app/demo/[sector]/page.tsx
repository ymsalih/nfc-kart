import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { RevealIbansResult } from "@/blocks/iban/state";
import { brand } from "@/config/brand";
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

/** Bilerek geçersiz IBAN: kopyalansa da hiçbir banka kabul etmez. */
async function revealDemoIban(holderName: string): Promise<RevealIbansResult> {
  "use server";
  return { ok: true, accounts: [{ iban: `TR${"0".repeat(24)}`, holderName: holderName.slice(0, 120), bankName: "Örnek banka" }] };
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
      <p className="flex min-h-11 items-center justify-center gap-4 bg-white px-4 text-sm text-neutral-800">
        Örnek sayfa. Kişi kurgusaldır.
        {brand.whatsapp && <Link href={`/siparis/${sector.id}`} className="flex min-h-11 items-center font-semibold underline underline-offset-4">Bu karttan istiyorum</Link>}
      </p>
      {/* Örnek duyuruların bitiş tarihi yoktur, o anki saate gerek kalmaz. */}
      <SectorPage
        sector={sector}
        {...demoInput(sector)}
        now={new Date(0)}
        leadAction={submitDemoLead}
        revealIbans={revealDemoIban.bind(null, sector.demo.profile.fullName)}
        cvHref="/ornek-cv.pdf"
        vcardHref={`/demo/${sector.id}/vcard`}
      />
    </>
  );
}
