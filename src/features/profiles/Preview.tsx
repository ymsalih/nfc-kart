"use client";

import { cn } from "cn";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

interface PreviewProps { profileId: string; version: string }

/** Sayfanın kendisini gösterir. `version` değişince (her kayıttan sonra) kaydırma yerini koruyarak yenilenir. */
export function Preview({ profileId, version, className }: PreviewProps & { className?: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const shown = useRef(version);
  useEffect(() => {
    if (shown.current === version) return;
    shown.current = version;
    const page = frame.current?.contentWindow?.location;
    // Telefonda gizliyken hiç yüklenmemiş olabilir, açılınca zaten güncel gelir.
    if (page && page.href !== "about:blank") page.reload();
  }, [version]);
  return (
    <iframe
      ref={frame} loading="lazy" src={`/onizleme/${profileId}`} title="Sayfanın önizlemesi"
      className={cn("h-[min(780px,calc(100dvh-3rem))] w-full rounded-lg border", className)}
    />
  );
}

/** Geniş ekranda düzenleme ve önizleme yan yana, telefonda iki düğmeyle değişir. Yazılanlar kaybolmaz. */
export function WithPreview({ children, ...preview }: PreviewProps & { children: ReactNode }) {
  const [isPreviewing, setIsPreviewing] = useState(false);
  const tab = (label: string, value: boolean) => (
    <Button type="button" variant={isPreviewing === value ? "default" : "outline"} aria-pressed={isPreviewing === value} className="flex-1" onClick={() => setIsPreviewing(value)}>
      {label}
    </Button>
  );
  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_375px]">
      <div role="group" aria-label="Görünüm" className="sticky top-0 z-10 -mx-4 flex gap-2 bg-background px-4 py-2 sm:-mx-6 sm:px-6 lg:hidden">
        {tab("Düzenle", false)}
        {tab("Önizleme", true)}
      </div>
      <div className={cn("min-w-0", isPreviewing && "max-lg:hidden")}>{children}</div>
      <aside className={cn(!isPreviewing && "max-lg:hidden")}>
        <div className="mx-auto max-w-md lg:sticky lg:top-6"><Preview {...preview} className="max-lg:h-[calc(100dvh-10rem)]" /></div>
      </aside>
    </div>
  );
}
