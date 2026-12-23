import { expect, it } from "vitest";
import { leadSchema } from "./schema";

it("numarayı E.164 biçimine, boş notu null'a çevirir", () => {
  expect(leadSchema.parse({ name: " Şule Çağ ", phone: "0532 123 45 67", note: "  " })).toEqual({
    name: "Şule Çağ",
    phone: "+905321234567",
    note: null,
  });
});

it("eksik ve hatalı alanları ayrı ayrı bildirir", () => {
  const result = leadSchema.safeParse({ name: " ", phone: "123", note: "a".repeat(501) });
  expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(["name", "phone", "note"]);
});
