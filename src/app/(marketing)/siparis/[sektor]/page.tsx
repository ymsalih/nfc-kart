import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { cardFaceDesign } from "@/sectors/print/design";
import { getSector, sectorIds } from "@/sectors/registry";
import { OrderForm } from "./OrderForm";

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return sectorIds.map((sektor) => ({ sektor }));
}

async function loadSector(params: PageProps<"/siparis/[sektor]">["params"]) {
  return getSector((await params).sektor) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/siparis/[sektor]">): Promise<Metadata> {
  return { title: `Kart siparişi: ${(await loadSector(params)).label}` };
}

export default async function OrderSectorPage({ params }: PageProps<"/siparis/[sektor]">) {
  const sector = await loadSector(params);
  return (
    <>
      <p className="flex flex-wrap items-center gap-x-4 text-lg">
        <span className="font-semibold">{sector.label}</span>
        <Link href="/siparis" className="inline-flex min-h-11 items-center underline underline-offset-4">Mesleği değiştir</Link>
      </p>
      <h1 className="mt-1 text-[2rem] leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-[2.75rem]">Kartınızı görün, fiyat alın</h1>
      <OrderForm design={cardFaceDesign(sector)} sectorId={sector.id} sectorLabel={sector.label} hasPrintDesign={Boolean(sector.print)} whatsapp={brand.whatsapp} />
    </>
  );
}
