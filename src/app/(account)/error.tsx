"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AccountError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto max-w-sm space-y-4 px-5 pt-16">
      <h1 className="text-2xl font-semibold">Bu ekran açılamadı</h1>
      <p>Son işlem kaydedilmemiş olabilir. Yeniden deneyip kontrol edin.</p>
      <Button onClick={retry}>Yeniden dene</Button>
    </main>
  );
}
