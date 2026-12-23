"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { formatIban } from "@/lib/iban";
import { primaryButtonClass, secondaryButtonClass } from "../ui";
import type { RevealIbans, RevealIbansResult } from "./state";

export function IbanReveal({ reveal }: { reveal: RevealIbans }) {
  const [result, setResult] = useState<RevealIbansResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState("");
  const listRef = useRef<HTMLUListElement>(null);

  // Düğme kaybolur, klavye ve ekran okuyucu açılan bilgiden devam eder.
  useEffect(() => {
    if (result?.ok) listRef.current?.focus();
  }, [result]);

  const open = () => startTransition(async () => {
    setResult(await reveal().catch(() => ({ ok: false as const, message: "IBAN açılamadı. İnternet bağlantını kontrol edip yeniden dene." })));
  });
  const copy = async (text: string, label: string) => {
    // Kopyalama yalnızca https ve localhost'ta çalışır.
    const isCopied = await navigator.clipboard?.writeText(text).then(() => true, () => false);
    setCopied(isCopied ? `${label} kopyalandı.` : `${label} kopyalanamadı. Üzerine basılı tutup kopyalayabilirsin.`);
  };

  if (!result?.ok) {
    return (
      <>
        {result && <p role="alert" className="mb-3 font-medium text-(--ink)">{result.message}</p>}
        <button type="button" disabled={isPending} onClick={open} className={`${primaryButtonClass} w-full disabled:opacity-70 sm:w-auto`}>
          {isPending ? "Açılıyor…" : "IBAN'ı göster"}
        </button>
      </>
    );
  }

  return (
    <>
      <ul ref={listRef} tabIndex={-1} aria-label="Hesaplar" className="space-y-4 outline-none">
        {result.accounts.map(({ iban, holderName, bankName }) => (
          <li key={iban} className="rounded-(--radius) border border-(--line) bg-(--surface) p-5 text-(--ink)">
            <p className="text-lg leading-snug font-semibold wrap-break-word">{holderName}</p>
            <p className="mt-1 text-lg leading-relaxed tabular-nums select-all">{formatIban(iban)}</p>
            {bankName && <p className="text-(--muted)">{bankName}</p>}
            <div className="mt-4 grid gap-2.5 sm:flex">
              <button type="button" className={primaryButtonClass} onClick={() => copy(iban, "IBAN")}>IBAN&apos;ı kopyala</button>
              <button type="button" className={secondaryButtonClass} onClick={() => copy(holderName, "Ad")}>Adı kopyala</button>
            </div>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-3 min-h-6 text-(--ink)">{copied}</p>
      <p className="mt-1 text-sm text-(--muted)">Göndermeden önce bankanda çıkan adın yukarıdaki adla aynı olduğunu kontrol et.</p>
    </>
  );
}
