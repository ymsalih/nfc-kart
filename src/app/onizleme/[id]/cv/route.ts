import { cvResponse } from "@/features/cv/file";
import { loadForEdit } from "@/features/profiles/edit";

/** Yayında olmayan sayfanın CV'si. Yetkiyi loadForEdit denetler. */
export async function GET(_request: Request, { params }: RouteContext<"/onizleme/[id]/cv">) {
  const profile = await loadForEdit((await params).id);
  const response = profile && (await cvResponse(profile.client, { id: profile.row.id, fullName: profile.row.full_name }));
  return response || new Response("CV bulunamadı.", { status: 404 });
}
