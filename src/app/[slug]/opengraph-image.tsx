import { notFound } from "next/navigation";
import { getPublicProfile } from "@/features/profiles/queries";
import { getSector } from "@/sectors/registry";
import { createShareImage, shareImageSize } from "@/sectors/shareImage";

export const alt = "Dijital kartvizit";
export const size = shareImageSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const lookup = await getPublicProfile((await params).slug);
  const sector = lookup.status === "found" && getSector(lookup.profile.sector);
  if (!sector) notFound();
  return createShareImage(sector, lookup.profile);
}
