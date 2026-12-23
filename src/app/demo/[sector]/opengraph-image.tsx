import { notFound } from "next/navigation";
import { getSector, sectorIds } from "@/sectors/registry";
import { createShareImage, shareImageSize } from "@/sectors/shareImage";
import { demoInput } from "./input";

export const alt = "Örnek dijital kartvizit";
export const size = shareImageSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return sectorIds.map((sector) => ({ sector }));
}

export default async function Image({ params }: { params: Promise<{ sector: string }> }) {
  const sector = getSector((await params).sector);
  if (!sector) notFound();
  return createShareImage(sector, demoInput(sector));
}
