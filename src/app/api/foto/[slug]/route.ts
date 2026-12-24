import { photoResponse, readPublicPhoto } from "@/features/photo/file";
import { getPublicProfile } from "@/features/profiles/queries";
import { getSector } from "@/sectors/registry";

const missing = () => new Response("Fotoğraf yok.", { status: 404, headers: { "Cache-Control": "no-store" } });

/** Yayındaki sayfanın fotoğrafı. Adresinde sürüm vardır (?v=), değişen fotoğraf eskisinin yerine hemen gelir. */
export async function GET(_request: Request, { params }: RouteContext<"/api/foto/[slug]">) {
  const lookup = await getPublicProfile((await params).slug);
  if (lookup.status !== "found") return missing();
  const { id, sector, photoVersion } = lookup.profile;
  if (!photoVersion || !getSector(sector)?.hasPhoto) return missing();
  const photo = await readPublicPhoto(id);
  // Yalnızca ziyaretçinin kendi tarayıcısında durur, aradaki sunucularda kalmaz.
  return photo ? photoResponse(photo, "private, max-age=86400") : missing();
}
