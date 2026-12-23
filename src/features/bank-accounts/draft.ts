import { isValidIban, normalizeIban } from "@/lib/iban";

export const OWNERSHIP = "Bu hesap bana veya işletmeme aittir. Aldığım ödemeler için fiş/fatura düzenlemekten ben sorumluyum.";
export const NOT_ACCEPTED = "Devam etmek için hesabın size ait olduğunu onaylayın.";
export const INVALID_IBAN = "IBAN hatalı. TR ile başlayan 26 karakteri bankanızdan kopyalayıp yapıştırın.";
export const INVALID_HOLDER = "Hesap sahibinin adını ve soyadını yazın.";

/** Onay adımında gösterilen, sonra şifreyle birlikte sunucuya giden bilgiler. */
export interface Draft {
  holder_name: string;
  iban: string;
  bank_name: string;
  replaces: string;
  accepted: "on";
}

type DraftCheck = { draft: Draft } | { message: string; fields: Record<string, string | undefined> };

/** İlk adımın tarayıcıdaki denetimi. Sunucu aynı kuralları schema.ts ile yeniden denetler. */
export function checkDraft(formData: FormData): DraftCheck {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const iban = normalizeIban(text("iban"));
  const fields = {
    holder_name: text("holder_name").length < 3 ? INVALID_HOLDER : undefined,
    iban: isValidIban(iban) ? undefined : INVALID_IBAN,
  };
  if (fields.holder_name || fields.iban) return { message: "İşaretli alanları düzeltin.", fields };
  if (!formData.has("accepted")) return { message: NOT_ACCEPTED, fields: {} };
  return { draft: { holder_name: text("holder_name"), iban, bank_name: text("bank_name"), replaces: text("replaces"), accepted: "on" } };
}
