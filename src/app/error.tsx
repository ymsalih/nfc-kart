"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-semibold">Sayfa şu anda açılamıyor</h1>
      <p>Sorun bizden kaynaklanıyor. Biraz sonra yeniden deneyin.</p>
      <button type="button" onClick={retry} className="min-h-11 rounded border border-current px-5 font-medium">
        Yeniden dene
      </button>
    </main>
  );
}
