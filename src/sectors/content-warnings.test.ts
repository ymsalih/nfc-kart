import { expect, it } from "vitest";
import { findContentWarnings } from "./content-warnings";
import { healthSector } from "./health";

const sector = { contentWarnings: [{ terms: ["kesin çözüm", "İLK SEANS"], message: "Bu ifade sorun çıkarabilir." }] };

it("Türkçe büyük-küçük harfe bakmadan iç içe metinlerde arar", () => {
  expect(findContentWarnings(sector, { links: [{ title: "KESİN ÇÖZÜM" }], text: "ilk seans" })).toEqual({
    terms: ["kesin çözüm", "İLK SEANS"], messages: ["Bu ifade sorun çıkarabilir."],
  });
});

it("sağlık mesleklerinde fiyat, kampanya ve hasta teşekkürü uyarır, sıradan bilgi uyarmaz", () => {
  const terms = (text: string) => findContentWarnings(healthSector, { text }).terms;
  expect(terms("İlk muayene ÜCRETSİZ, %20 İndirim")).toEqual(["ücret", "indirim"]);
  expect(terms("Hastalarımızın teşekkürleri")).toEqual(["teşekkür"]);
  expect(terms("Çocuk sağlığı ve hastalıkları. Mutluluk için düzenli uyku ve hareket.")).toEqual([]);
});

it("eşleşme yoksa boş döner", () => {
  expect(findContentWarnings(sector, { text: "Merhaba" })).toEqual({ terms: [], messages: [] });
  expect(findContentWarnings({}, { text: "kesin çözüm" })).toEqual({ terms: [], messages: [] });
});
