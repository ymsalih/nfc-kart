import jsQR from "jsqr";
import { expect, it } from "vitest";
import { qrSvg } from "./qr";

/** SVG'deki dikdörtgenleri piksele çevirir. */
function rasterize(svg: string, scale = 4) {
  const size = Number(/viewBox="0 0 (\d+)/.exec(svg)![1]);
  const width = size * scale;
  const pixels = new Uint8ClampedArray(width * width * 4).fill(255);
  const black = /fill="#000" d="([^"]+)"/.exec(svg)![1]!;
  for (const [, x, y, length] of black.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    for (let row = Number(y) * scale; row < (Number(y) + 1) * scale; row++) {
      for (let column = Number(x) * scale; column < (Number(x) + Number(length)) * scale; column++) {
        pixels.fill(0, (row * width + column) * 4, (row * width + column) * 4 + 3);
      }
    }
  }
  return { pixels, width, black };
}

it("QR kodu gerçek bir okuyucuyla aynı adresi verir", () => {
  const url = "https://ornek.com/k/ABCD2345?s=q";
  const { pixels, width } = rasterize(qrSvg(url));
  expect(jsQR(pixels, width, width)?.data).toBe(url);
});

it("dört modül sessiz alan bırakır", () => {
  const { black } = rasterize(qrSvg("https://ornek.com/k/ABCD2345?s=q"));
  const starts = [...black.matchAll(/M(\d+) (\d+)/g)];
  expect(Math.min(...starts.map((m) => Number(m[1])))).toBe(4);
  expect(Math.min(...starts.map((m) => Number(m[2])))).toBe(4);
});
