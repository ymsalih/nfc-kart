import Papa from "papaparse";
import { z } from "zod";
import { emailField, nameField, optionalText, phoneField } from "@/lib/fields";
import { slugify } from "@/lib/slug";

export const MAX_PEOPLE = 200;

const personSchema = z.object({
  fullName: nameField(80), title: optionalText(80), phone: phoneField, email: emailField,
});
export type Person = z.output<typeof personSchema>;
type Column = keyof Person;

/** Başlıklar slugify'dan geçmiş haliyle karşılaştırılır: "E-Posta" → "e-posta". */
const COLUMNS: Record<string, Column> = {
  ad: "fullName", "ad-soyad": "fullName", "adi-soyadi": "fullName", isim: "fullName",
  unvan: "title", gorev: "title",
  telefon: "phone", tel: "phone", cep: "phone", "cep-telefonu": "phone",
  "e-posta": "email", eposta: "email", email: "email", "e-mail": "email", mail: "email",
};
const LABELS: Record<Column, string> = { fullName: "Ad", title: "Unvan", phone: "Telefon", email: "E-posta" };

export interface PersonRow {
  /** Dosyadaki satır numarası, Excel'de gördüğü gibi. */
  line: number;
  values: Record<Column, string>;
  person: Person | null;
  errors: string[];
}

export type PeopleCsv = { ok: true; rows: PersonRow[] } | { ok: false; message: string };

/** Ayracı (virgül ya da Excel'in noktalı virgülü) kendisi bulur. */
export function parsePeopleCsv(text: string, existing: { phones: Set<string>; emails: Set<string> }): PeopleCsv {
  const { data } = Papa.parse<string[]>(text.replace(/^\uFEFF/, "").trimEnd(), { delimitersToGuess: [";", ",", "\t"] });
  const [header = [], ...lines] = data;
  const columns = header.map((name) => COLUMNS[slugify(name)]);
  if (!columns.includes("fullName")) {
    return { ok: false, message: "İlk satırda sütun adları olmalı: Ad, Unvan, Telefon, E-posta." };
  }

  const seen = { phones: new Set(existing.phones), emails: new Set(existing.emails) };
  const rows = lines.flatMap((cells, index): PersonRow[] => {
    if (cells.every((cell) => !cell.trim())) return [];
    const values: PersonRow["values"] = { fullName: "", title: "", phone: "", email: "" };
    columns.forEach((column, position) => {
      if (column) values[column] = cells[position]?.trim() ?? "";
    });

    const result = personSchema.safeParse(values);
    const errors = result.success
      ? []
      : result.error.issues.map((issue) => `${LABELS[issue.path[0] as Column]}: ${issue.message}`);
    if (result.success) {
      const { phone, email } = result.data;
      if (phone && seen.phones.has(phone)) errors.push("Telefon: Bu numara listede ya da organizasyonda zaten var.");
      if (email && seen.emails.has(email)) errors.push("E-posta: Bu adres listede ya da organizasyonda zaten var.");
      if (!errors.length) {
        if (phone) seen.phones.add(phone);
        if (email) seen.emails.add(email);
      }
    }
    return [{ line: index + 2, values, person: result.success && !errors.length ? result.data : null, errors }];
  });

  if (rows.length === 0) return { ok: false, message: "Dosyada kişi yok." };
  if (rows.length > MAX_PEOPLE) {
    return { ok: false, message: `Bir seferde en fazla ${MAX_PEOPLE} kişi aktarılır. Dosyayı bölün.` };
  }
  return { ok: true, rows };
}
