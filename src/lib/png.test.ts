import { expect, it } from "vitest";
import { withDpi } from "./png";

it("çözünürlüğü başlıktan hemen sonra yazar, resmi değiştirmez", () => {
  const png = Uint8Array.from({ length: 60 }, (_, index) => index);
  const result = Buffer.from(withDpi(png, 600));
  expect(result.subarray(0, 33)).toEqual(Buffer.from(png.subarray(0, 33)));
  expect(result.subarray(54)).toEqual(Buffer.from(png.subarray(33)));
  // 600 dpi = metrede 23622 piksel. Son dört bayt PNG'nin sağlama toplamıdır.
  expect(result.subarray(33, 54).toString("hex")).toBe("00000009" + "70485973" + "00005c46" + "00005c46" + "01" + "14944341");
});
