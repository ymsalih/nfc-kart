import { describe, expect, it } from "vitest";
import { checkDraft, INVALID_IBAN, NOT_ACCEPTED } from "./draft";
import { bankAccountSchema } from "./schema";

const form = (changes: Record<string, string | null> = {}) => {
  const data = new FormData();
  const values = { holder_name: "Şule Işıkoğlu", iban: "tr33 0006 1005 1978 6457 8413 26", bank_name: "", replaces: "", accepted: "on", ...changes };
  for (const [name, value] of Object.entries(values)) if (value !== null) data.set(name, value);
  return data;
};

describe.each([
  ["tarayıcı", (data: FormData) => { const r = checkDraft(data); return "draft" in r ? null : [r.message, ...Object.values(r.fields)].join(" "); }],
  ["sunucu", (data: FormData) => bankAccountSchema.safeParse(Object.fromEntries(data)).error?.issues.map((issue) => issue.message).join(" ") ?? null],
])("%s denetimi", (_name, problem) => {
  it("doğru bilgiyi kabul eder", () => expect(problem(form())).toBeNull());
  it("tek hanesi yanlış IBAN'ı reddeder", () => expect(problem(form({ iban: "TR330006100519786457841327" }))).toContain(INVALID_IBAN));
  it("ad boşsa reddeder", () => expect(problem(form({ holder_name: "  " }))).not.toBeNull());
  it("sorumluluk kutusu işaretlenmeden geçmez", () => expect(problem(form({ accepted: null }))).toContain(NOT_ACCEPTED));
});

it("tarayıcıdan geçen bilgi sunucudan da geçer, isteğe bağlı alanlar boş kalabilir", () => {
  const result = checkDraft(form());
  expect(bankAccountSchema.parse("draft" in result && result.draft)).toMatchObject({ bank_name: null, replaces: null });
});

it("IBAN boşluksuz saklanır", () => {
  expect(bankAccountSchema.parse(Object.fromEntries(form())).iban).toBe("TR330006100519786457841326");
});
