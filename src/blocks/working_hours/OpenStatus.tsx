"use client";

import { useNow } from "../use-now";
import { getOpenStatus, type WeekHours } from "./hours";

/** Sayfa önbellekten geldiği için açık/kapalı bilgisi ziyaretçinin cihazında hesaplanır. */
export function OpenStatus({ week }: { week: WeekHours }) {
  const now = useNow();
  // Yer önceden ayrılır, bilgi gelince sayfa kaymaz.
  if (!now) return <span className="mt-0.5 block min-h-[1.375em]" />;

  const status = getOpenStatus(week, now);
  return (
    <span className="mt-0.5 block min-h-[1.375em] leading-snug text-(--ink)">
      <strong className="font-semibold">{status.isOpen ? "Şu an açık" : "Şu an kapalı"}</strong>
      {status.isOpen && `, kapanış ${status.closes}`}
      {!status.isOpen && status.opens && `, açılış ${[status.opens.day, status.opens.time].filter(Boolean).join(" ")}`}
    </span>
  );
}
