import type { CSSProperties } from "react";
import { ProfileCard } from "@/sectors/ProfileCard";
import { getPalette } from "@/sectors/resolve";
import type { SectorDefinition } from "@/sectors/types";
import { Waves } from "../BrandLink";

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
