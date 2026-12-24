import { describe, expect, it } from "vitest";
import { cvError, MAX_CV_BYTES } from "./schema";

const file = (content: BlobPart) => new File([content], "cv.pdf", { type: "application/pdf" });

describe("cvError", () => {
  it("PDF'i kabul eder", async () => expect(await cvError(file("%PDF-1.7 içerik"))).toBeNull());

  it.each([
    ["dosya seçilmemiş", null, "seçin"], ["metin alanı", "%PDF-1.7", "seçin"], ["boş dosya", file(""), "seçin"],
    ["adı PDF, içi HTML", file("<html>"), "PDF değil"],
    ["3 MB'tan büyük", file("%PDF-".padEnd(MAX_CV_BYTES + 1)), "3 MB"],
  ])("%s reddedilir", async (_name, input, message) => expect(await cvError(input)).toContain(message));
});
