"use client";

import { type ReactNode, useId, useState, useTransition } from "react";
import { ActionForm, ResultMessage } from "@/components/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ActionResult } from "@/lib/action-result";
import { importPeople, previewPeople } from "./actions";
import type { PersonRow } from "./people-csv";

/** Excel dosyayı UTF-8 yerine Türkçe Windows kodlamasıyla kaydetmiş olabilir. */
async function readText(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1254").decode(bytes);
  }
}

/** Dosya sunucuya yüklenmez, içindeki metin okunur. Kayıt ancak önizlemeden sonra yapılır. */
export function ImportPeople({ organizationId, children }: { organizationId: string; children: ReactNode }) {
  const id = useId();
  const [file, setFile] = useState<{ text: string; rows: PersonRow[] } | null>(null);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isReading, startReading] = useTransition();
  const valid = file?.rows.filter((row) => row.person).length ?? 0;
  const invalid = (file?.rows.length ?? 0) - valid;

  const choose = (input: HTMLInputElement) => startReading(async () => {
    const chosen = input.files?.[0];
    setFile(null);
    setResult(null);
    if (!chosen) return;
    if (chosen.size > 500_000) return setResult({ ok: false, message: "Dosya çok büyük. Yalnızca kişi listesini içeren CSV dosyasını seçin." });
    const text = await readText(chosen);
    const preview = await previewPeople(organizationId, text);
    if (preview.ok) setFile({ text, rows: preview.rows });
    else setResult({ ok: false, message: preview.message });
    // Aynı dosya düzeltilip yeniden seçilebilsin.
    input.value = "";
  });

  return (
    <div className="space-y-4">
      <div className="max-w-sm space-y-1.5">
        <Label htmlFor={id}>CSV dosyası</Label>
        <Input id={id} type="file" accept=".csv,text/csv" aria-describedby={`${id}-note`} onChange={(event) => choose(event.currentTarget)} />
        <p id={`${id}-note`} className="text-sm text-muted-foreground">İlk satır sütun adları olmalı: Ad, Unvan, Telefon, E-posta.</p>
      </div>
      {isReading && <p role="status">Dosya okunuyor…</p>}
      <ResultMessage result={result} />
      {file && (
        <>
          <p role="status">
            {valid} kişi eklenecek{invalid > 0 && `, ${invalid} hatalı satır atlanacak. Dosyayı düzeltip yeniden seçebilirsiniz`}.
          </p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Satır</TableHead><TableHead>Ad</TableHead><TableHead>Unvan</TableHead>
                <TableHead>Telefon</TableHead><TableHead>E-posta</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {file.rows.map(({ line, values, errors }) => (
                <TableRow key={line}>
                  <TableCell>{line}</TableCell>
                  <TableCell className="min-w-44 whitespace-normal">
                    {values.fullName}
                    {errors.length > 0 && <p className="text-destructive">{errors.join(" ")}</p>}
                  </TableCell>
                  <TableCell>{values.title}</TableCell>
                  <TableCell>{values.phone}</TableCell>
                  <TableCell>{values.email}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {valid > 0 && (
            <ActionForm
              action={async (formData) => {
                const next = await importPeople(organizationId, String(formData.get("sector")), file.text);
                if (next.ok) setFile(null);
                setResult(next);
                return next;
              }}
              submitLabel={`${valid} kişiyi ekle`} className="max-w-sm space-y-4"
            >
              {children}
            </ActionForm>
          )}
        </>
      )}
    </div>
  );
}
