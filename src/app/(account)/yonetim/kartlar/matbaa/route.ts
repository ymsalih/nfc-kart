import { getSiteUrl } from "@/config/site-url";
import { buildPrintFile } from "@/features/cards/print-file";
import { CARD_LIST_LIMIT, getCardsForPrint } from "@/features/cards/queries";
import { parseCardCode } from "@/lib/card-code";

/** Yetkiyi getCardsForPrint denetler. */
export async function POST(request: Request) {
  const form = await request.formData();
  const codes = form.getAll("kod").flatMap((code) => (typeof code === "string" ? (parseCardCode(code) ?? []) : []));
  if (!codes.length || codes.length > CARD_LIST_LIMIT) {
    return new Response(`1 ile ${CARD_LIST_LIMIT} arasında kart seçin.`, { status: 400 });
  }
  const cards = await getCardsForPrint(codes);
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
  return new Response(buildPrintFile(cards, getSiteUrl()), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="matbaa-${day}-${cards.length}-kart.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
