import { z } from "zod";
import { emailField, nameField, optionalText, phoneField } from "@/lib/fields";
import { isValidSlug, slugify } from "@/lib/slug";

/** Kart sahibinin de değiştirebildiği alanlar (sütun yetkileriyle aynı). */
export const detailsSchema = z.object({
  full_name: nameField(80),
  title: optionalText(80),
  company: optionalText(120),
  phone: phoneField,
  whatsapp: phoneField,
  whatsapp_message: optionalText(300),
  email: emailField,
});

export const organizationIdField = z.union([z.literal("").transform(() => null), z.uuid()]);

export const slugField = z
  .string()
  .transform(slugify)
  .refine(isValidSlug, "Bu adres kullanılamaz. En az 2 harf yazın, sayfa adlarını (panel, giris gibi) kullanmayın.");
