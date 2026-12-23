import { strToU8, zipSync } from "fflate";
import Papa from "papaparse";
import { cardLinks } from "@/lib/card-code";
import { qrSvg } from "@/lib/qr";
import { slugify } from "@/lib/slug";

/** Matbaa zip'i: her karta bir SVG ve hepsinin listesi. */
export function buildPrintFile(cards: { code: string; name: string }[], siteUrl: string): Uint8Array<ArrayBuffer> {
  const files: Record<string, Uint8Array> = {};
  const list = cards.map(({ code, name }) => {
    const { qr } = cardLinks(siteUrl, code);
    const file = `qr/${[code, slugify(name)].filter(Boolean).join("-")}.svg`;
    files[file] = strToU8(qrSvg(qr));
    return { Ad: name, Kod: code, Adres: qr, "QR dosyası": file };
  });
  // BOM ve noktalı virgül: Türkçe Excel dosyayı doğru açsın. "=" ile başlayan ad formül sayılmasın.
  const csv = `\uFEFF${Papa.unparse(list, { delimiter: ";", escapeFormulae: true })}\r\n`;
  return zipSync({ "liste.csv": strToU8(csv), ...files });
}
