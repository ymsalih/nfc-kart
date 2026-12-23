"use client";

import { useSyncExternalStore } from "react";
import { ActionForm } from "@/components/form";
import { brand } from "@/config/brand";
import { whatsappUrl } from "@/lib/phone";
import { acceptLink } from "./actions";
import { readAccessLink } from "./links";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function AcceptLink() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => null);
  if (hash === null) return <p role="status">Yükleniyor…</p>;

  const link = readAccessLink(hash);
  return (
    <>
      {link ? (
        <>
          <p className="leading-relaxed">Devam edince yeni şifrenizi yazacağınız sayfa açılır. Bu link bir kez kullanılır.</p>
          <ActionForm action={() => acceptLink(link.type, link.token)} submitLabel="Devam et" submitClassName="w-full">
            {null}
          </ActionForm>
        </>
      ) : (
        <p className="leading-relaxed">Bu link eksik ya da hatalı. Size gönderilen linki yeniden açın.</p>
      )}
      <p className="text-sm leading-relaxed text-muted-foreground">
        Link çalışmazsa yenisini isteyin.{" "}
        {brand.whatsapp && (
          <a href={whatsappUrl(brand.whatsapp, "Merhaba, davet linkim çalışmıyor.")} className="inline-block py-1 underline underline-offset-4">
            WhatsApp&apos;tan yaz
          </a>
        )}
      </p>
    </>
  );
}
