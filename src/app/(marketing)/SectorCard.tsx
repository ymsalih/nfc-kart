import type { CSSProperties } from "react";
import { ProfileCard } from "@/sectors/ProfileCard";
import { getPalette } from "@/sectors/resolve";
import type { SectorDefinition } from "@/sectors/types";

/** Kartın temassız okunduğunu gösteren dalga. */
export function Waves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M7 9.2a5.2 5.2 0 0 1 0 5.6M11 6.6a10 10 0 0 1 0 10.8M15 4a15 15 0 0 1 0 16" />
    </svg>
  );
}

export const cardVariables = (sector: SectorDefinition) => Object.fromEntries(
  Object.entries(getPalette(sector, "").variables).map(([name, value]) => [`--${name}`, value]),
) as CSSProperties;

/** Basılı kartın kendisi, gerçek ölçüsünün oranında (85,6 × 54 mm). */
export function SectorCard({ sector, className = "" }: { sector: SectorDefinition; className?: string }) {
  return (
    <div style={cardVariables(sector)} className={`relative aspect-[85.6/54] ${className}`}>
      <ProfileCard
        as="p" Motif={sector.Motif} nameStyle={sector.nameStyle} profile={{ ...sector.demo.profile, company: null }}
        className="size-full rounded-[4.5%/7.2%] p-[6.5%] leading-tight [&_p]:text-[clamp(0.875rem,9.5cqw,2.25rem)] [&_p+p]:mt-[0.4em] [&_p+p]:text-[clamp(0.6875rem,4.6cqw,1.0625rem)]"
      />
      <Waves className="absolute top-[9%] right-[6%] size-[clamp(1rem,8%,1.75rem)] text-(--card-ink)" />
    </div>
  );
}
