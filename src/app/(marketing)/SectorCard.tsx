import type { CSSProperties } from "react";
import { getPalette } from "@/sectors/resolve";
import type { SectorDefinition } from "@/sectors/types";

/** Sektörün örnek sayfasına giden küçük kart: aynı sahne, aynı renkler. */
export function SectorCard({ sector }: { sector: SectorDefinition }) {
  const { Background, demo } = sector;
  const variables = Object.fromEntries(
    Object.entries(getPalette(sector, "").variables).map(([name, value]) => [`--${name}`, value]),
  ) as CSSProperties;
  return (
    <a href={`/demo/${sector.id}`} className="group block">
      {/* Oran, gerçek kartın oranıdır: 85,6 x 54 mm */}
      <span
        aria-hidden="true" style={variables}
        className="@container relative flex aspect-[85.6/54] flex-col overflow-hidden rounded-[0.6rem] bg-(--bg) text-(--ink) shadow-[0_1px_2px_#16130a33,0_10px_24px_-12px_#16130a80] motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-1.5"
      >
        <span className="block min-h-0 flex-1 overflow-hidden bg-(--stage,var(--hero,var(--surface)))"><Background part="scene" /></span>
        <span className="flex items-center justify-between gap-2 px-[6cqw] py-[4.5cqw]">
          <span className="min-w-0">
            <span className="block truncate text-[7cqw] leading-tight font-bold">{demo.profile.fullName}</span>
            <span className="block truncate text-[5cqw] leading-snug text-(--muted)">{demo.profile.title}</span>
          </span>
          <Waves className="size-[10cqw] shrink-0 text-(--accent)" />
        </span>
      </span>
      <span className="flex min-h-12 items-center text-base font-semibold underline decoration-2 underline-offset-4 sm:text-lg">{sector.label}</span>
    </a>
  );
}

/** Temassız okuma işareti. */
export function Waves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M6 9.5a5 5 0 0 1 0 5M10.5 7a9.5 9.5 0 0 1 0 10M15 4.5a14.5 14.5 0 0 1 0 15" />
    </svg>
  );
}
