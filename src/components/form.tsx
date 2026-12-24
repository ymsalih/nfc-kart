"use client";

import { type ComponentProps, createContext, type ReactNode, useContext, useEffect, useId, useLayoutEffect, useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/lib/action-result";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { NativeSelect } from "./ui/native-select";
import { Textarea } from "./ui/textarea";

const FieldErrors = createContext<Record<string, string | undefined>>({});

export function ResultMessage({ result }: { result: ActionResult | null }) {
  if (!result?.message) return null;
  return (
    <p role={result.ok ? "status" : "alert"} className={`text-sm font-medium ${result.ok ? "text-success" : "text-destructive"}`}>
      {result.message}
    </p>
  );
}

/** Hata olunca yazılanları silmeyen, sonucu altında gösteren form. */
export function ActionForm({ action, submitLabel, resetOnSuccess, children, className = "space-y-4", submitClassName, submitVariant, onSuccess }: {
  action: (formData: FormData) => Promise<ActionResult>;
  submitLabel: string;
  resetOnSuccess?: boolean;
  children: ReactNode;
  className?: string;
  submitClassName?: string;
  submitVariant?: ComponentProps<typeof Button>["variant"];
  onSuccess?: () => void;
}) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  // Next.js ayrılınan sayfayı gizli tutar. Yeni açılan formda önceki kişinin bilgisi durmasın.
  useLayoutEffect(() => {
    const form = formRef.current;
    return () => {
      form?.reset();
      setResult(null);
    };
  }, []);
  // Uzun formda hata ekranın dışında kalabilir: klavye ve ekran ilk hatalı alana gider.
  useEffect(() => {
    if (result && !result.ok) formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [result]);
  return (
    <form
      ref={formRef}
      className={className}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        startTransition(async () => {
          const next = await action(formData);
          setResult(next);
          if (!next?.ok) return;
          if (resetOnSuccess) form.reset();
          onSuccess?.();
        });
      }}
    >
      <FieldErrors value={(result && !result.ok && result.fields) || {}}>{children}</FieldErrors>
      <Button type="submit" variant={submitVariant} disabled={isPending} className={submitClassName}>
        {isPending ? "Bekleyin…" : submitLabel}
      </Button>
      <ResultMessage result={result} />
    </form>
  );
}

interface FieldProps {
  name: string;
  label: string;
  hint?: string;
}

function Field({ name, label, hint, children }: FieldProps & { children: (props: {
  id: string; name: string; "aria-invalid": boolean; "aria-describedby": string | undefined;
}) => ReactNode }) {
  const id = useId();
  const error = useContext(FieldErrors)[name];
  const note = error ?? hint;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children({ id, name, "aria-invalid": Boolean(error), "aria-describedby": note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={error ? "text-sm font-medium text-destructive" : "text-sm text-muted-foreground"}>
          {note}
        </p>
      )}
    </div>
  );
}

export function TextField({ name, label, hint, ...props }: FieldProps & ComponentProps<"input">) {
  return <Field {...{ name, label, hint }}>{(field) => <Input {...field} {...props} />}</Field>;
}

/** Yazılanı göstererek telefonda yanlış yazılan şifreyi buldurur. */
export function PasswordField({ name, label, hint, ...props }: FieldProps & Omit<ComponentProps<"input">, "type">) {
  const [isShown, setIsShown] = useState(false);
  return (
    <Field {...{ name, label, hint }}>
      {(field) => (
        <div className="relative">
          <Input {...field} {...props} type={isShown ? "text" : "password"} autoCapitalize="none" spellCheck={false} className="pr-20" />
          <button
            type="button" aria-label={isShown ? "Şifreyi gizle" : "Şifreyi göster"} onClick={() => setIsShown(!isShown)}
            className="absolute inset-y-0 right-0 rounded-md px-3 text-sm font-medium"
          >
            {isShown ? "Gizle" : "Göster"}
          </button>
        </div>
      )}
    </Field>
  );
}

export function TextAreaField({ name, label, hint, ...props }: FieldProps & ComponentProps<"textarea">) {
  return <Field {...{ name, label, hint }}>{(field) => <Textarea {...field} {...props} />}</Field>;
}

export function SelectField({ name, label, hint, children, ...props }: FieldProps & Omit<ComponentProps<"select">, "size">) {
  return (
    <Field {...{ name, label, hint }}>
      {(field) => <NativeSelect {...field} {...props}>{children}</NativeSelect>}
    </Field>
  );
}

/** Tek düğmelik işlem: kapat, aç, işaretle. */
export function ActionButton({ action, children, ...props }: Omit<ComponentProps<typeof Button>, "onClick"> & {
  action: () => Promise<ActionResult>;
}) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();
  return (
    <>
      <Button type="button" {...props} disabled={isPending || props.disabled} onClick={() => startTransition(async () => setResult(await action()))}>
        {children}
      </Button>
      {result && !result.ok && <ResultMessage result={result} />}
    </>
  );
}
