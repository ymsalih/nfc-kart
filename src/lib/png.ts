import { crc32 } from "node:zlib";

const HEADER = 33; // imza (8) ve IHDR bölümü (25)

/** Matbaa programı görseli gerçek ölçüsünde açsın diye PNG'ye çözünürlüğünü yazar (pHYs bölümü). */
export function withDpi(png: Uint8Array, dpi: number): Uint8Array<ArrayBuffer> {
  const chunk = Buffer.alloc(21);
  chunk.writeUInt32BE(9, 0);
  chunk.write("pHYs", 4, "latin1");
  const perMeter = Math.round(dpi / 0.0254);
  chunk.writeUInt32BE(perMeter, 8);
  chunk.writeUInt32BE(perMeter, 12);
  chunk[16] = 1; // birim: metre
  chunk.writeUInt32BE(crc32(chunk.subarray(4, 17)), 17);
  return new Uint8Array(Buffer.concat([png.subarray(0, HEADER), chunk, png.subarray(HEADER)]));
}
