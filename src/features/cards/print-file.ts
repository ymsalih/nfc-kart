import { strToU8, Zip, ZipPassThrough, zipSync } from "fflate";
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
  return zipSync({ "liste.csv": listFile(list), ...files });
}

/** Dosya büyük olduğu için parça parça gönderilir: bir arka yüz yaklaşık bir saniyede çizilir. */
export function streamNamelessPrint(
  codes: string[], siteUrl: string, front: Uint8Array, drawBack: (code: string) => Promise<Uint8Array>, onError: (error: unknown) => void,
): ReadableStream<Uint8Array> {
  const backOf = (code: string) => `arka-yuz/${code}.png`;
  let next = 0;
  let zip: Zip;
  const add = (name: string, content: Uint8Array) => {
    // PNG zaten sıkıştırılmıştır.
    const file = new ZipPassThrough(name);
    zip.add(file);
    file.push(content, true);
  };
  return new ReadableStream({
    start(controller) {
      zip = new Zip((error, chunk, isLast) => {
        if (error) return controller.error(error);
        controller.enqueue(chunk);
        if (isLast) controller.close();
      });
      add("liste.csv", listFile(codes.map((code) => ({ Kod: code, Adres: cardLinks(siteUrl, code).qr, "Ön yüz": "on-yuz.png", "Arka yüz": backOf(code) }))));
      add("on-yuz.png", front);
    },
    async pull(controller) {
      const code = codes[next++];
      if (!code) return zip.end();
      try {
        add(backOf(code), await drawBack(code));
      } catch (error) {
        onError(error);
        controller.error(error);
      }
    },
    cancel: () => zip.terminate(),
  });
}

function listFile(rows: Record<string, string>[]): Uint8Array {
  // BOM ve noktalı virgül: Türkçe Excel dosyayı doğru açsın. "=" ile başlayan ad formül sayılmasın.
  return strToU8(`\uFEFF${Papa.unparse(rows, { delimiter: ";", escapeFormulae: true })}\r\n`);
}
