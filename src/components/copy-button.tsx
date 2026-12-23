"use client";

import { useState } from "react";
import { Button } from "./ui/button";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        // Kopyalama yalnızca https ve localhost'ta çalışır.
        const isCopied = await navigator.clipboard?.writeText(text).then(() => true, () => false);
        setState(isCopied ? "copied" : "failed");
        setTimeout(() => setState("idle"), 2000);
      }}
    >
      <span aria-live="polite">{state === "copied" ? "Kopyalandı" : state === "failed" ? "Kopyalanamadı" : label}</span>
    </Button>
  );
}
