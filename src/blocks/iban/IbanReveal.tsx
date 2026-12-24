"use client";

import { Check } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState, useTransition } from "react";
import { formatIban } from "@/lib/iban";
import { primaryButtonClass, secondaryButtonClass } from "../ui";
import type { RevealIbans, RevealIbansResult } from "./state";

/** `opensItself`: düğme beklemez, sayfa açılınca IBAN'ı yükler, ilkini tarayıcı izin verdiği anda kopyalar. */
export function IbanReveal({ reveal, opensItself = false }: { reveal: RevealIbans; opensItself?: boolean }) {
  const [result, setResult] = useState<RevealIbansResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState({ text: "", message: "" });
  const listRef = useRef<HTMLUListElement>(null);
  const isPressed = useRef(false);
  const hasStarted = useRef(false);
  /** Kopyalanmak için ziyaretçinin ilk dokunuşunu bekleyen IBAN. */
  const [waiting, setWaiting] = useState("");

  // Düğme kaybolur, klavye ve ekran okuyucu açılan bilgiden devam eder.
  useEffect(() => {
    if (result?.ok && isPressed.current) listRef.current?.focus();
  }, [result]);

  const load = async () => {
    const next = await reveal().catch(() => ({ ok: false as const, message: "IBAN açılamadı. İnternet bağlantını kontrol edip yeniden dene." }));
    setResult(next);
    return next;
  };
  const open = () => {
    isPressed.current = true;
    startTransition(async () => void (await load()));
  };
  const copyQuietly = async (iban: string) => {
    const isCopied = await navigator.clipboard?.writeText(iban).then(() => true, () => false);
    if (isCopied) setCopied({ text: iban, message: "IBAN kopyalandı." });
    return Boolean(isCopied);
  };
  const openItself = useEffectEvent(() => startTransition(async () => {
    const next = await load();
    const first = next.ok && next.accounts[0];
    // Paneldeki önizleme kart sahibinin kopyaladığı şeyi silmesin.
    if (!first || window.self !== window.top) return;
    if (!(await copyQuietly(first.iban))) setWaiting(first.iban);
  }));
  useEffect(() => {
    if (!opensItself || hasStarted.current) return;
    hasStarted.current = true;
    openItself();
  }, [opensItself]);

  // Güncel tarayıcılar dokunuş olmadan kopyalatmaz: sayfanın neresine olursa olsun ilk dokunuş yeter.
  const copyOnTouch = useEffectEvent(async (event: Event) => {
    // Bölümün kendi düğmeleri ne kopyalayacağını bilir.
    const isOwnButton = listRef.current?.contains(event.target as Node);
    if (isOwnButton || (await copyQuietly(waiting))) setWaiting("");
  });
  useEffect(() => {
    if (!waiting) return;
    const listener = (event: Event) => void copyOnTouch(event);
    const events = ["pointerup", "click"];
    events.forEach((name) => document.addEventListener(name, listener, true));
    return () => events.forEach((name) => document.removeEventListener(name, listener, true));
  }, [waiting]);
  const copy = async (text: string, label: string) => {
    // Kopyalama yalnızca https ve localhost'ta çalışır.
    const isCopied = await navigator.clipboard?.writeText(text).then(() => true, () => false);
    setCopied(isCopied
      ? { text, message: `${label} kopyalandı.` }
      : { text: "", message: `${label} kopyalanamadı. Üzerine basılı tutup kopyalayabilirsin.` });
  };

  if (!result?.ok) {
    return (
      // Kendiliğinden açılırken IBAN'ın yeri ayrılır, altındaki bölümler parmağın altından kaymaz.
      <div className={opensItself && !result ? "min-h-[19.25rem] sm:min-h-[14.5rem]" : undefined}>
        {result && <p role="alert" className="mb-3 font-medium text-(--ink)">{result.message}</p>}
        <button type="button" disabled={isPending} onClick={open} className={`${secondaryButtonClass} w-full disabled:opacity-70`}>
          {isPending ? "Açılıyor…" : "IBAN'ı göster"}
        </button>
      </div>
    );
  }

  return (
    <>
      <ul ref={listRef} tabIndex={-1} aria-label="Hesaplar" className="space-y-4 outline-none">
        {result.accounts.map(({ iban, holderName, bankName }) => (
          <li key={iban} className="@container rounded-[1.25rem] bg-(--surface) p-5 text-(--ink)">
            <p className="text-lg leading-snug font-semibold wrap-break-word">{holderName}</p>
            <p className="mt-1 text-[clamp(1rem,5.5cqw,1.125rem)] leading-relaxed text-balance select-all">{formatIban(iban)}</p>
            {bankName && <p className="text-(--muted)">{bankName}</p>}
            <div className="mt-4 grid gap-2.5 sm:flex">
              <button type="button" className={primaryButtonClass} onClick={() => copy(iban, "IBAN")}>
                {copied.text === iban ? <><Check aria-hidden className="size-5" />IBAN kopyalandı</> : "IBAN'ı kopyala"}
              </button>
              <button type="button" className={secondaryButtonClass} onClick={() => copy(holderName, "Ad")}>
                {copied.text === holderName ? <><Check aria-hidden className="size-5" />Ad kopyalandı</> : "Adı kopyala"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {/* Kopyalandığı düğmenin üstünde yazar, burada yalnızca ekran okuyucuya duyurulur. */}
      <p role="status" className={copied.text ? "sr-only" : "mt-3 text-(--ink)"}>{copied.message}</p>
      <p className="mt-3 text-sm text-(--muted)">Göndermeden önce bankanda çıkan adın yukarıdaki adla aynı olduğunu kontrol et.</p>
    </>
  );
}
