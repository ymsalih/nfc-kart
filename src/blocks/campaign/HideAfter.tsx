"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Sayfa önbellekten gelse bile süresi dolan duyuruyu gizler. */
export function HideAfter({ time, children }: { time: number; children: ReactNode }) {
  const isPast = useSyncExternalStore(subscribe, () => Date.now() > time, () => false);
  return isPast ? null : children;
}
