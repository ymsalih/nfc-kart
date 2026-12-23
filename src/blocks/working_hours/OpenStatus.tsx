"use client";

import { useSyncExternalStore } from "react";
import { getOpenStatus } from "./hours";
import type { WeekHours } from "./days";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}
const currentMinute = () => Math.floor(Date.now() / 60_000);

/** Sayfa önbellekten geldiği için açık/kapalı bilgisi ziyaretçinin cihazında hesaplanır. */
export function OpenStatus({ week }: { week: WeekHours }) {
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  // Yer önceden ayrılır, bilgi gelince sayfa kaymaz.
  if (minute === null) return <p className="min-h-6" />;

  const status = getOpenStatus(week, new Date(minute * 60_000));
  return (
    <p className="min-h-6 text-(--ink)">
      <strong className="font-semibold">{status.isOpen ? "Şu an açık" : "Şu an kapalı"}</strong>
      {status.isOpen && `, kapanış ${status.closes}`}
      {!status.isOpen && status.opens && `, açılış ${[status.opens.day, status.opens.time].filter(Boolean).join(" ")}`}
    </p>
  );
}
