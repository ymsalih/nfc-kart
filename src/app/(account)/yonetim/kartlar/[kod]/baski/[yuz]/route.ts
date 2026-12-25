import { getSiteUrl } from "@/config/site-url";
import { getCardForPrint } from "@/features/cards/queries";
import { cardLinks } from "@/lib/card-code";
import { slugify } from "@/lib/slug";
import { createPrintImage } from "@/sectors/printImage";
import { getSector } from "@/sectors/registry";

const SIDES = { "on-yuz.png": "front", "arka-yuz.png": "back" } as const;

/** Kartın matbaaya verilecek ön ya da arka yüzü. Yetkiyi getCardForPrint denetler. */
export async function GET(_request: Request, { params }: RouteContext<"/yonetim/kartlar/[kod]/baski/[yuz]">) {
  const { kod, yuz } = await params;
  const card = await getCardForPrint(kod);
  const sector = card ? getSector(card.profile.sector) : undefined;
  if (!card || !sector?.print || !Object.hasOwn(SIDES, yuz)) return new Response("Bu kartın baskı tasarımı yok.", { status: 404 });

  const { full_name: fullName, title, palette } = card.profile;
  const png = await createPrintImage(
    sector, { palette, profile: { fullName, title }, qrUrl: cardLinks(getSiteUrl(), card.code).qr, code: card.code }, SIDES[yuz as keyof typeof SIDES],
  );
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `inline; filename="${card.code}-${slugify(fullName)}-${yuz}"`,
      "Cache-Control": "no-store",
    },
  });
}
