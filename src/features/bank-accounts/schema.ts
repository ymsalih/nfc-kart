import { z } from "zod";
import { optionalText } from "@/lib/fields";
import { isValidIban, normalizeIban } from "@/lib/iban";
import { INVALID_HOLDER, INVALID_IBAN, NOT_ACCEPTED } from "./draft";

export const bankAccountSchema = z.object({
  holder_name: z.string().trim().min(3, INVALID_HOLDER).max(120, "Hesap sahibinin adı en fazla 120 karakter olabilir."),
  iban: z.string().transform(normalizeIban).refine(isValidIban, INVALID_IBAN),
  bank_name: optionalText(80),
  accepted: z.literal("on", NOT_ACCEPTED),
  /** Doluysa yeni kayıt eklendikten sonra bu kayıt sayfadan kalkar. */
  replaces: z.union([z.literal("").transform(() => null), z.uuid()]),
});
