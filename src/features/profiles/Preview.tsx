"use client";

import { useEffect, useRef } from "react";

/** Sayfanın kendisini gösterir. `version` değişince (her kayıttan sonra) kaydırma yerini koruyarak yenilenir. */
export function Preview({ profileId, version }: { profileId: string; version: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const shown = useRef(version);
  useEffect(() => {
    if (shown.current === version) return;
    shown.current = version;
    frame.current?.contentWindow?.location.reload();
  }, [version]);
  return (
    <iframe
      ref={frame} src={`/onizleme/${profileId}`} title="Sayfanın önizlemesi"
      className="h-[min(780px,calc(100dvh-3rem))] w-full rounded-lg border"
    />
  );
}
