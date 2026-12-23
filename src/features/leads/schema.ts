import { z } from "zod";
import { parsePhone } from "@/lib/phone";

export const leadSchema = z.object({
  name: z.string().trim().min(2, "Adını yaz.").max(80, "Ad en fazla 80 karakter olabilir."),
  phone: z.string().transform((value, ctx) => {
    const phone = parsePhone(value);
    if (phone) return phone;
    ctx.addIssue({ code: "custom", message: "Telefonu 05xx xxx xx xx biçiminde yaz." });
    return z.NEVER;
  }),
  note: z
    .string()
    .trim()
    .max(500, "Not en fazla 500 karakter olabilir.")
    .transform((value) => value || null),
});
