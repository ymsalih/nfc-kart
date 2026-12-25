import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { HEIGHT, WIDTH } from "./print/front";
import { createPrintImage } from "./printImage";
import { allSectors } from "./registry";
import { cardColorsOf } from "./resolve";

/** Tek pikselin rengi. 8 bit RGBA PNG içindir (PNG belirtimi, 9. bölüm: satır süzgeçleri). */
function pixel(png: Buffer, x: number, y: number): string {
  const width = png.readUInt32BE(16);
  const chunks: Buffer[] = [];
  for (let at = 8; at < png.length; at += png.readUInt32BE(at) + 12) {
    if (png.toString("latin1", at + 4, at + 8) === "IDAT") chunks.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)));
  }
  const raw = inflateSync(Buffer.concat(chunks));
  let above = Buffer.alloc(width * 4);
  for (let row = 0; ; row++) {
    const start = row * (width * 4 + 1);
    const line = Buffer.from(raw.subarray(start + 1, start + 1 + width * 4));
    for (let i = 0; i < line.length; i++) {
      const [left, up, corner] = [i < 4 ? 0 : line[i - 4]!, above[i]!, i < 4 ? 0 : above[i - 4]!];
      const guess = left + up - corner;
      const [a, b, c] = [Math.abs(guess - left), Math.abs(guess - up), Math.abs(guess - corner)];
      const paeth = a <= b && a <= c ? left : b <= c ? up : corner;
      line[i] = line[i]! + [0, left, up, (left + up) >> 1, paeth][raw[start]!]!;
    }
    if (row === y) return `#${line.toString("hex", x * 4, x * 4 + 3)}`;
    above = line;
  }
}

describe.each(allSectors.filter((sector) => sector.print))("kart baskısı: $id", (sector) => {
  it.each(["front", "back"] as const)("%s: 91,6 × 60 mm, 600 dpi", async (side) => {
    const png = Buffer.from(await createPrintImage(sector, {
      palette: sector.palettes[0].id, profile: { fullName: "Muhammed Şükrü Karamehmetoğulları", title: null }, qrUrl: "https://ornek.com/k/ABCD2345?s=q",
    }, side));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2164, 1417]);
    expect(png.subarray(37, 41).toString()).toBe("pHYs");
  }, 30_000);

  it.runIf(sector.print?.qr?.hasPlate)("karekodun renkli çerçevesi kartın ortasında", async () => {
    const png = Buffer.from(await createPrintImage(sector, { palette: "", profile: { fullName: "Ali Can", title: null }, qrUrl: "https://ornek.com/k/ABCD2345?s=q" }, "back"));
    expect([png[24], png[25]]).toEqual([8, 6]);
    const scale = 2164 / WIDTH;
    const y = Math.round((sector.print!.qr!.top + 5) * scale);
    expect(y).toBeLessThan(HEIGHT * scale);
    for (const offset of [-90, 0, 90]) expect(pixel(png, Math.round((WIDTH / 2 + offset) * scale), y)).toBe(cardColorsOf(sector, "")("plate"));
  }, 30_000);
});
