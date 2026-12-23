import { strFromU8, unzipSync } from "fflate";
import { expect, it } from "vitest";
import { buildPrintFile } from "./print-file";

it("her karta bir QR ve Excel'in açabildiği bir liste koyar", () => {
  const zip = unzipSync(buildPrintFile(
    [{ code: "ABCD2345", name: "Şule Işıkoğlu" }, { code: "EFGH6789", name: "" }, { code: "JKMN2345", name: "=1+1" }],
    "https://ornek.com",
  ));
  expect(Object.keys(zip).sort()).toEqual([
    "liste.csv", "qr/ABCD2345-sule-isikoglu.svg", "qr/EFGH6789.svg", "qr/JKMN2345-1-1.svg",
  ]);
  const lines = new TextDecoder("utf-8", { ignoreBOM: true }).decode(zip["liste.csv"]).split("\r\n");
  expect(lines[0]).toBe("\uFEFFAd;Kod;Adres;QR dosyası");
  expect(lines[1]).toBe("Şule Işıkoğlu;ABCD2345;https://ornek.com/k/ABCD2345?s=q;qr/ABCD2345-sule-isikoglu.svg");
  expect(lines[3]).toContain("'=1+1");
  expect(strFromU8(zip["qr/EFGH6789.svg"]!)).toContain("<svg");
});
