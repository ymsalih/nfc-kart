import { getSiteUrl } from "@/config/site-url";
import { buildPrintFile, streamNamelessPrint } from "@/features/cards/print-file";
import { CARD_LIST_LIMIT, getCardsForPrint } from "@/features/cards/queries";
import { cardLinks, parseCardCode } from "@/lib/card-code";
import { reportError } from "@/lib/report-error";
import { createPrintImage } from "@/sectors/printImage";
import { findNamelessDesign } from "@/sectors/registry";
import type { PrintSide } from "@/sectors/types";

/** Tasarımlı dosyada her kart için bir görsel çizilir. */
const DESIGN_LIMIT = 50;

const download = (body: BodyInit, name: string) => new Response(body, {
  headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${name}.zip"`, "Cache-Control": "no-store" },
});

/** Yetkiyi getCardsForPrint denetler. */
export async function POST(request: Request) {
  const form = await request.formData();
  const codes = form.getAll("kod").flatMap((code) => (typeof code === "string" ? (parseCardCode(code) ?? []) : []));
  const wanted = String(form.get("tasarim") ?? "");
  const limit = wanted ? DESIGN_LIMIT : CARD_LIST_LIMIT;
  if (!codes.length || codes.length > limit) {
    return new Response(`1 ile ${limit} arasında kart seçin.`, { status: 400 });
  }
  const cards = await getCardsForPrint(codes);
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
  if (!wanted) return download(buildPrintFile(cards, getSiteUrl()), `matbaa-${day}-${cards.length}-kart`);

  const design = findNamelessDesign(wanted);
  if (!design) return new Response("Böyle bir tasarım yok.", { status: 400 });
  const { sector, palette } = design;
  const other = cards.find((card) => card.sector && card.sector !== sector.id);
  if (other) return new Response(`${other.code} kartı ${other.name} adına başka bir tasarımla açılmış. Seçimden çıkarıp yeniden deneyin.`, { status: 400 });

  const draw = (code: string, side: PrintSide) => createPrintImage(
    sector, { palette, profile: { fullName: "", title: null }, qrUrl: cardLinks(getSiteUrl(), code).qr, code }, side,
  );
  const front = await draw("", "front");
  return download(
    streamNamelessPrint(cards.map((card) => card.code), getSiteUrl(), front, (code) => draw(code, "back"), (error) => reportError(error, "Matbaa dosyası")),
    `matbaa-${day}-${sector.id}-${palette}-${cards.length}-kart`,
  );
}
