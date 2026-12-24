import { photoResponse, readPhoto } from "@/features/photo/file";
import { loadForEdit } from "@/features/profiles/edit";

/** Yayında olmayan sayfanın fotoğrafı. Yetkiyi loadForEdit denetler. */
export async function GET(_request: Request, { params }: RouteContext<"/onizleme/[id]/foto">) {
  const profile = await loadForEdit((await params).id);
  const photo = profile && (await readPhoto(profile.client, profile.row.id));
  return photo ? photoResponse(photo, "private, no-store") : new Response("Fotoğraf yok.", { status: 404 });
}
