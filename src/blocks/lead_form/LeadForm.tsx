"use client";

import { type ReactNode, useActionState, useEffect, useRef } from "react";
import { primaryButtonClass } from "../ui";
import { HONEYPOT_FIELD, type LeadAction } from "./state";

const inputClass =
  "mt-1.5 block min-h-12 w-full field-sizing-content resize-none rounded-xl border border-(--field-line) bg-(--field) px-4 py-2.5 text-base text-(--field-ink) placeholder:text-(--field-ink)/70";

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`lead-${name}`} className="text-sm font-medium">{label}</label>
      {children}
      {error && <p id={`lead-${name}-error`} className="mt-1.5 text-sm font-medium">{error}</p>}
    </div>
  );
}

export function LeadForm({ action, noteLabel, submitLabel }: { action: LeadAction; noteLabel: string; submitLabel: string }) {
  const [state, formAction, isPending] = useActionState(action, { status: "idle" });
  const resultRef = useRef<HTMLParagraphElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") resultRef.current?.focus();
    if (state.status === "error") formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <p ref={resultRef} tabIndex={-1} role="status" className="text-lg leading-relaxed font-medium">
        {state.message}
      </p>
    );
  }

  const error = state.status === "error" ? state : null;
  const field = (name: "name" | "phone" | "note") => ({
    id: `lead-${name}`,
    name,
    defaultValue: error?.values[name],
    "aria-invalid": Boolean(error?.fields?.[name]),
    "aria-describedby": error?.fields?.[name] ? `lead-${name}-error` : undefined,
    className: inputClass,
  });

  return (
    <form ref={formRef} action={formAction} noValidate className="space-y-4">
      <Field label="Ad soyad" name="name" error={error?.fields?.name}>
        <input {...field("name")} autoComplete="name" maxLength={80} required />
      </Field>
      <Field label="Telefon" name="phone" error={error?.fields?.phone}>
        <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={25} placeholder="05xx xxx xx xx" required />
      </Field>
      <Field label={noteLabel} name="note" error={error?.fields?.note}>
        <textarea {...field("note")} rows={1} maxLength={500} />
      </Field>
      <div aria-hidden="true" className="absolute left-[-9999px]">
        <label>
          Bu alanı boş bırakın
          <input name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error?.message && <p role="alert" className="font-medium">{error.message}</p>}
      <button type="submit" disabled={isPending} className={`${primaryButtonClass} w-full disabled:opacity-70`}>
        {isPending ? "Gönderiliyor…" : submitLabel}
      </button>
      <p className="text-sm leading-relaxed text-(--muted)">
        Bilgilerin yalnızca seni geri aramak için kaydedilir.{" "}
        {/* Yeni sekme: yazılan bilgiler kaybolmasın. */}
        <a href="/kvkk" target="_blank" className="inline-block py-1 underline underline-offset-4">
          KVKK aydınlatma metni
        </a>
      </p>
    </form>
  );
}
