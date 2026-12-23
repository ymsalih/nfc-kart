import { expect, it } from "vitest";
import { findContentWarnings } from "./content-warnings";

const sector = { contentWarnings: [{ terms: ["kesin çözüm", "İLK SEANS"], message: "Bu ifade sorun çıkarabilir." }] };

it("Türkçe büyük-küçük harfe bakmadan iç içe metinlerde arar", () => {
  expect(findContentWarnings(sector, { links: [{ title: "KESİN ÇÖZÜM" }], text: "ilk seans" })).toEqual({
    terms: ["kesin çözüm", "İLK SEANS"], messages: ["Bu ifade sorun çıkarabilir."],
  });
});

it("eşleşme yoksa boş döner", () => {
  expect(findContentWarnings(sector, { text: "Merhaba" })).toEqual({ terms: [], messages: [] });
  expect(findContentWarnings({}, { text: "kesin çözüm" })).toEqual({ terms: [], messages: [] });
});
