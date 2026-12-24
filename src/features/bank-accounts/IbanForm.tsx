"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ActionForm, PasswordField, TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { type ActionResult, failure } from "@/lib/action-result";
import { formatIban } from "@/lib/iban";
import { addBankAccount } from "./actions";
import { checkDraft, type Draft, OWNERSHIP } from "./draft";

/** İki adım: bilgiler yazılır, sonra büyük yazıyla gösterilip şifreyle onaylanır. */
export function IbanForm({ replaceable, isFull }: { replaceable: string | null; isFull: boolean }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isDone, setIsDone] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Next.js ayrılınan sayfayı gizli tutar, yazılan IBAN orada beklemesin.
  useLayoutEffect(() => () => {
    setDraft(null);
    setIsDone(false);
  }, []);

  useEffect(() => {
    if (draft) headingRef.current?.focus();
  }, [draft]);

  const check = async (formData: FormData): Promise<ActionResult> => {
    const result = checkDraft(formData);
    if (!("draft" in result)) return failure(result.message, result.fields);
    setIsDone(false);
    setDraft(result.draft);
    return { ok: true };
  };
  const save = (formData: FormData) => {
    const values = new FormData();
    for (const [name, value] of Object.entries(draft!)) values.set(name, value);
    values.set("password", String(formData.get("password") ?? ""));
    return addBankAccount(values);
  };

  return (
    <div className="max-w-xl space-y-6">
      {isDone && <p role="status" className="font-medium">IBAN&apos;ınız kaydedildi.</p>}
      {draft && (
        <section aria-labelledby="iban-onay" className="space-y-5 rounded-lg border p-5">
          <h3 id="iban-onay" ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-none">Doğru mu?</h3>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-muted-foreground">Hesap sahibi</dt>
              <dd className="text-2xl font-semibold break-words">{draft.holder_name}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">IBAN</dt>
              <dd className="text-2xl font-semibold tabular-nums">{formatIban(draft.iban)}</dd>
            </div>
          </dl>
          <p>Ziyaretçileriniz parayı bu hesaba gönderir. Onayladığınızda sayfanızda hemen görünür.</p>
          <ActionForm action={save} submitLabel="Evet, doğru" onSuccess={() => {
            formRef.current?.querySelector("form")?.reset();
            setDraft(null);
            setIsDone(true);
          }}>
            <PasswordField name="password" label="Şifreniz" autoComplete="current-password" hint="Panele girerken yazdığınız şifre." />
          </ActionForm>
          <Button type="button" variant="outline" onClick={() => setDraft(null)}>Geri dön, düzelt</Button>
        </section>
      )}
      {isFull && <p className="text-muted-foreground">En fazla 2 IBAN ekleyebilirsiniz. Yenisi için önce birini kaldırın.</p>}
      <div ref={formRef} hidden={isFull || draft !== null}>
        <ActionForm action={check} submitLabel="Devam et">
          <TextField name="holder_name" label="Hesap sahibinin adı" maxLength={120} autoComplete="off" hint="Bankadaki adın aynısı. Ödeyen kişi bu adı karşılaştırır." />
          <TextField name="iban" label="IBAN" maxLength={40} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="TR00 0000 0000 0000 0000 0000 00" className="tabular-nums" />
          <TextField name="bank_name" label="Banka (isteğe bağlı)" maxLength={80} autoComplete="off" />
          {replaceable && (
            <CheckRow name="replaces" value={replaceable} defaultChecked label="Şu anki IBAN'ımın yerine geçsin" />
          )}
          <CheckRow name="accepted" value="on" label={OWNERSHIP} />
        </ActionForm>
      </div>
    </div>
  );
}

function CheckRow({ label, ...props }: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex items-start gap-3 py-1.5">
      <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" {...props} />
      <span>{label}</span>
    </label>
  );
}
