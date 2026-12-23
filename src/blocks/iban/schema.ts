import { z } from "zod";

/** Bilerek boş: IBAN blok verisinde değil, kendi kuralları olan bank_accounts tablosundadır. */
export const ibanSchema = z.object({});
export type IbanData = z.infer<typeof ibanSchema>;
