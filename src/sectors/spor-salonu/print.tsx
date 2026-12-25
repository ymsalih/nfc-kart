import { mix } from "../palette";
import { plateCard } from "../print/style";
import { facets, ground } from "../print/shapes";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

/** Yatay dambıl, ortası (0, 0), boyu 200. */
export function dumbbell(plate: string, bar: string) {
  const end = (
    <>
      <rect x="50" y="-46" width="20" height="92" rx="5" fill={plate} />
      <rect x="73" y="-34" width="16" height="68" rx="4" fill={mix(plate, "#000000", 0.12)} />
      <rect x="91" y="-12" width="9" height="24" rx="3" fill={bar} />
      <path stroke="#ffffff" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" d="M55 -38V34M78 -27V22" />
    </>
  );
  return (
    <>
      <rect x="-52" y="-8" width="104" height="16" fill={bar} />
      <path stroke="#ffffff" strokeOpacity="0.28" strokeWidth="3" d="M-50 -4H50" />
      {end}
      <g transform="rotate(180)">{end}</g>
    </>
  );
}

/** İşletme sahibinin 4 numaralı kart tasarımı: köşe parçaları, dambıllar ve nabız çizgisi. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const hot = color("hot");
  const steel = "#8d9096";
  return (
    <>
      {ground("#2a2a2c", color("card"))}
      {side === "back" && (
        <>
          <defs>
            <pattern id="karbon" width="20" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
              <path fill="#ffffff" fillOpacity="0.07" d="M0 0H10V5H0ZM10 6H20V11H10Z" /><path fill="#000000" fillOpacity="0.35" d="M10 0H20V5H10ZM0 6H10V11H0Z" />
            </pattern>
          </defs>
          <rect width="916" height="600" fill="url(#karbon)" />
        </>
      )}
      {facets({ main: hot, top: "#3d3f43", left: "#3d3f43" })}
      <g transform="translate(748 136) scale(0.92)">{dumbbell(steel, mix(steel, "#ffffff", 0.2))}</g>
      {side === "front" ? (
        <>
          <g transform="translate(458 176) rotate(45) scale(0.98)">{dumbbell(hot, steel)}</g>
          <g transform="translate(458 176) rotate(-45) scale(0.98)">{dumbbell(hot, steel)}</g>
          <g fill="none" stroke={hot} strokeWidth="5" strokeLinejoin="round">
            <path d="M0 312H92L104 286L121 364L139 250L155 330L163 304L173 318L180 312H192" />
            <path d="M724 312H738L745 300L753 326L768 250L785 364L801 286L813 312H916" />
          </g>
        </>
      ) : (
        <>
          <path stroke={hot} strokeWidth="5" d="M0 302H916" />
          <g transform="translate(192 302) scale(0.94)">{dumbbell(hot, hot)}</g>
          <g transform="translate(724 302) scale(0.94)">{dumbbell(hot, hot)}</g>
        </>
      )}
    </>
  );
}

/** `plate`: karekodun çerçevesi, üstünde beyaz yazı var. */
const colors = (hot: string, plate = hot): PrintColors => ({ card: "#141415", hot, action: mix(hot, "#ffffff", 0.1), swatch: hot, "card-ink": "#ffffff", "card-muted": "#e2e2e4", plate });

export const print: SectorDefinition["print"] = {
  ...plateCard, Art, label: "Spor Sektörü",
  colors: { turuncu: colors("#e2461a"), mavi: colors("#2a72d8"), yesil: colors("#1a955a"), sari: colors("#f2b71b", "#8f6600") },
};
