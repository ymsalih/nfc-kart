import { z } from "zod";
import { parsePhone } from "./phone";
import { toHttpsUrl } from "./url";

/** Formlarda ve CSV'de ortak alanlar. Boş bırakılan alan null olur. */
export const optionalText = (max: number) =>
  z.string().trim().max(max, `En fazla ${max} karakter olabilir.`).transform((value) => value || null);

export const nameField = (max: number) =>
  z.string().trim().min(2, "Bu alanı doldurun.").max(max, `En fazla ${max} karakter olabilir.`);

const parsed = (parse: (value: string) => string | null, message: string) =>
  z.string().trim().transform((value, ctx) => {
    if (!value) return null;
    const result = parse(value);
    if (result) return result;
    ctx.addIssue({ code: "custom", message });
    return z.NEVER;
  });

export const phoneField = parsed(parsePhone, "Telefonu 05xx xxx xx xx biçiminde yazın.");
export const urlField = parsed(toHttpsUrl, "Geçerli bir adres yazın: site.com");
export const emailField = parsed(
  (value) => z.email().max(254).safeParse(value.toLowerCase()).data ?? null,
  "Geçerli bir e-posta adresi yazın.",
);

/** Her alanın ilk hatası. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0])] ??= issue.message;
  return errors;
}

/** Formda bulunmayan alan boş sayılır. */
export const textValues = (formData: FormData) =>
  Object.fromEntries([...formData].filter((entry): entry is [string, string] => typeof entry[1] === "string"));
