"use client";

import { useEffect } from "react";
import { Notice, noticeButtonClass } from "./Notice";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <Notice title="Sayfa şu anda açılamıyor" text="Sorun bizden kaynaklanıyor. Biraz sonra yeniden deneyin.">
      <button type="button" onClick={retry} className={noticeButtonClass}>Yeniden dene</button>
    </Notice>
  );
}
