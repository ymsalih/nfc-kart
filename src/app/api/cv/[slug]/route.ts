import { cvResponse } from "@/features/cv/file";
import { getPublicProfile } from "@/features/profiles/queries";
import { allow } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";
import { visitorHash } from "@/lib/visitor";
import { getSector } from "@/sectors/registry";

const HOUR = 3600;
const text = (message: string, status: number) => new Response(message, { status, headers: { "Cache-Control": "no-store" } });

/** Sayfada CV düğmesi olan, yayındaki profilin PDF'i. Hız sınırı dosyanın sürekli indirilmesini önler. */
export async function GET(request: Request, { params }: RouteContext<"/api/cv/[slug]">) {
  const lookup = await getPublicProfile((await params).slug);
  if (lookup.status === "moved") {
    return new Response(null, { status: 307, headers: { Location: `/api/cv/${lookup.slug}`, "Cache-Control": "no-store" } });
  }
  if (lookup.status === "missing") return text("Bu sayfa artık yok.", 404);

  const { id, sector, blocks, hasCv, profile } = lookup.profile;
  const isShown = hasCv && blocks.some((block) => block.type === "cv") && getSector(sector)?.allowedBlocks.includes("cv");
  if (!isShown) return text("Bu sayfada CV yok.", 404);

  const allowed = (await allow(`cv:${id}:${visitorHash(request.headers)}`, 20, HOUR)) && (await allow(`cv:${id}`, 500, HOUR));
  if (!allowed) return text("CV çok sık açıldı. Bir saat sonra yeniden dene.", 429);
  return (await cvResponse(createServiceClient(), { id, fullName: profile.fullName })) ?? text("Bu sayfada CV yok.", 404);
}
