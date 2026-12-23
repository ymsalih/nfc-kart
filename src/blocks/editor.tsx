"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { type DefaultValues, type FieldError, type FieldValues, useForm, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import { ResultMessage } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/action-result";
import { parsePrice } from "@/lib/price";
import { toHttpsUrl } from "@/lib/url";
import type { BlockEditorProps } from "./types";

type Schema = z.ZodType<FieldValues, FieldValues>;
export type EditorForm<S extends Schema> = UseFormReturn<z.input<S>, unknown, z.output<S>>;

/** Bütün blok formlarının iskeleti: şemayla doğrular, kaydeder, sonucu gösterir. */
export function BlockEditor<S extends Schema>({ schema, value, onSave, children }: BlockEditorProps<z.output<S>> & {
  schema: S;
  children: (form: EditorForm<S>) => ReactNode;
}) {
  const form = useForm<z.input<S>, unknown, z.output<S>>({
    resolver: zodResolver(schema),
    defaultValues: value as unknown as DefaultValues<z.input<S>>,
  });
  const [result, setResult] = useState<ActionResult | null>(null);
  const { isSubmitting } = form.formState;
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={form.handleSubmit(
        async (data) => setResult(await onSave(data)),
        () => setResult({ ok: false, message: "Kaydedilmedi, işaretli alanları düzeltin." }),
      )}
    >
      {children(form)}
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Kaydediliyor…" : "Kaydet"}</Button>
      <ResultMessage result={result} />
    </form>
  );
}

interface RowProps {
  label: string;
  hint?: string;
  error?: Pick<FieldError, "message">;
}

function Row({ label, hint, error, children }: RowProps & { children: (props: {
  id: string; "aria-invalid": boolean; "aria-describedby": string | undefined;
}) => ReactNode }) {
  const id = useId();
  const note = error ? error.message || "Bu alanı kontrol edin." : hint;
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={error ? "text-sm font-medium text-destructive" : "text-sm text-muted-foreground"}>
          {note}
        </p>
      )}
    </div>
  );
}

export function TextRow({ label, hint, error, ...props }: RowProps & ComponentProps<"input">) {
  return <Row {...{ label, hint, error }}>{(row) => <Input {...props} {...row} />}</Row>;
}

export function TextAreaRow({ label, hint, error, ...props }: RowProps & ComponentProps<"textarea">) {
  return <Row {...{ label, hint, error }}>{(row) => <Textarea {...props} {...row} />}</Row>;
}

/** Boş alan null olur, "site.com" yazılırsa https:// eklenir. */
export const urlValue = { setValueAs: (value: string | null) => (value ? (toHttpsUrl(value) ?? value) : null) };
/** Listelerdeki zorunlu linkler için: boş kalırsa şema hata verir. */
export const requiredUrlValue = { setValueAs: (value: string) => toHttpsUrl(value) ?? value };
/** Boş alan null, "1.250" 1250 olur. Sayıya benzemeyen yazı olduğu gibi kalır, şema hata verir. */
export const integerValue = {
  setValueAs: (value: string | number | null) => {
    const text = String(value ?? "").replace(/[\s.]/g, "");
    return text === "" ? null : /^\d+$/.test(text) ? Number(text) : value;
  },
};
export const WHOLE_NUMBER_ERROR = { message: "Yalnızca rakam yazın, örneğin 450." };
/** Kuruşlu fiyat: "12,50" 12.5 olur. Fiyata benzemeyen yazı olduğu gibi kalır, şema hata verir. */
export const priceValue = {
  setValueAs: (value: string | number | null) => {
    const text = String(value ?? "").trim();
    return text === "" ? null : (parsePrice(text) ?? value);
  },
};
export const PRICE_ERROR = { message: "Fiyatı rakamla yazın, örneğin 12,50." };
