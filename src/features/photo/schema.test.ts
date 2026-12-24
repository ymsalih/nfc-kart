import { expect, it } from "vitest";
import { MAX_PHOTO_BYTES, photoError } from "./schema";

const jpeg = (size: number) => new Blob([new Uint8Array([0xff, 0xd8, 0xff]), new Uint8Array(size - 3)]);

it("yalnızca 300 KB'a kadar JPEG kabul edilir", async () => {
  expect(await photoError(jpeg(100))).toBeNull();
  expect(await photoError(jpeg(MAX_PHOTO_BYTES))).toBeNull();
  expect(await photoError(jpeg(MAX_PHOTO_BYTES + 1))).toMatch("çok büyük");
  expect(await photoError(new Blob(["<svg onload=alert(1)>"], { type: "image/jpeg" }))).toMatch("fotoğraf değil");
  for (const value of [null, "metin", new Blob([])]) expect(await photoError(value)).toMatch("seçin");
});
