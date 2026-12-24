import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { NameStyle } from "./types";

const BODY = "kart-sans-100-500";
const load = (file: string) => readFile(join(process.cwd(), "src/sectors/fonts", file));

/**
 * Paylaşım görselini ve kart baskısını üreten kütüphane değişken font okuyamaz: `nameStyle` için hazır dosya gerekir.
 * Hazır olanlar `src/sectors/fonts/` içindedir, yeni sektör bunlardan birini seçer.
 */
export function shareFontFiles({ stretch, weight }: NameStyle): { name: string; file: string }[] {
  const display = `kart-sans-${parseInt(stretch)}-${weight}`;
  return [
    { name: "Name", file: `${display}-latin.woff` },
    { name: "Name Ext", file: `${display}-latin-ext.woff` },
    { name: "Body", file: `${BODY}-latin.woff` },
    { name: "Body Ext", file: `${BODY}-latin-ext.woff` },
  ];
}

export const loadFonts = (nameStyle: NameStyle) =>
  Promise.all(shareFontFiles(nameStyle).map(async ({ name, file }) => ({ name, data: await load(file) })));
