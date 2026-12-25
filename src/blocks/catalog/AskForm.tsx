"use client";

import { type ReactNode, useState } from "react";
import { whatsappUrl } from "@/lib/phone";
import { primaryButtonClass } from "../ui";
import { askMessage, PRODUCT_FIELD } from "./message";

/** Listenin kendisi sunucudan gelir, burada yalnızca işaretlenenler izlenir. */
export function AskForm({ whatsapp, children }: { whatsapp: string; children: ReactNode }) {
  const [names, setNames] = useState<string[]>([]);
  const hasSelection = names.length > 0;
  return (
    <form
      autoComplete="off"
      onChange={(event) => setNames(new FormData(event.currentTarget).getAll(PRODUCT_FIELD).map(String))}
      onSubmit={(event) => event.preventDefault()}
    >
      {children}
      <div className={hasSelection ? "sticky bottom-0 z-10 flex items-center justify-between gap-4 border-t border-(--line) bg-(--panel) py-3 text-(--ink)" : "sr-only"}>
        <p role="status" className="font-semibold">{hasSelection && `${names.length} ürün seçildi`}</p>
        {hasSelection && <a href={whatsappUrl(whatsapp, askMessage(names))} className={primaryButtonClass}>WhatsApp&apos;tan sor</a>}
      </div>
    </form>
  );
}
