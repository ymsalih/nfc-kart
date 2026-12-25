import { strFromU8, strToU8, unzipSync } from "fflate";
import { expect, it, vi } from "vitest";
import { buildPrintFile, streamNamelessPrint } from "./print-file";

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

it("kişisiz baskı: tek ön yüz, her karta kendi arka yüzü", async () => {
  const stream = streamNamelessPrint(["ABCD2345", "EFGH6789"], "https://ornek.com", strToU8("on"), async (code) => strToU8(code), vi.fn());
  const zip = unzipSync(new Uint8Array(await new Response(stream).arrayBuffer()));
  expect(Object.keys(zip).sort()).toEqual(["arka-yuz/ABCD2345.png", "arka-yuz/EFGH6789.png", "liste.csv", "on-yuz.png"]);
  expect(strFromU8(zip["arka-yuz/EFGH6789.png"]!)).toBe("EFGH6789");
  expect(strFromU8(zip["liste.csv"]!)).toContain("ABCD2345;https://ornek.com/k/ABCD2345?s=q;on-yuz.png;arka-yuz/ABCD2345.png");
});

it("bir kart çizilemezse eksik dosya tamamlanmış sayılmaz", async () => {
  const onError = vi.fn();
  const stream = streamNamelessPrint(["ABCD2345"], "https://ornek.com", strToU8("on"), () => Promise.reject(new Error("çizilemedi")), onError);
  await expect(new Response(stream).arrayBuffer()).rejects.toThrow();
  expect(onError).toHaveBeenCalledOnce();
});
