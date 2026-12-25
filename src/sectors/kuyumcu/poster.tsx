import { corner, STONE } from "../print/ornament";
import { at, frame, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";

const glint = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

/** Altın çerçeve, üst köşelerde süs, ortada parlayan pırlanta. Fotoğraf varsa taşın yerine geçer. */
export const Poster: PosterDrawing = ({ color, hasPhoto }) => {
  const metal = color("metal");
  const lines = frame(metal, [{ shape: "round", inset: 13, width: 1.8 }]);
  return {
    background: glowGround(color("glow"), color("card")),
    frame: lines,
    top: (
      <>
        
        {at(20, 20, 0.74, corner(metal))}{at(380, 20, 0.74, corner(metal), 0, -1)}
        {!hasPhoto && (
          <>
            {/* Taştan yayılan ışık */}
            <path stroke={metal} strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" d={Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 + i / 12), r = i % 2 ? 104 : 118; return `M${(200 + 92 * Math.cos(a)).toFixed(1)} ${(134 + 92 * Math.sin(a)).toFixed(1)}L${(200 + r * Math.cos(a)).toFixed(1)} ${(134 + r * Math.sin(a)).toFixed(1)}`; }).join("")} />
            {at(200 - 68 * 1.08, 90, 1.08, <><path fill={metal} fillOpacity="0.14" d="M0 32L27 0H109L136 32L68 108Z" /><path fill={metal} fillOpacity="0.2" d="M42 32L68 0L94 32L68 108Z" /><path fill="none" stroke={metal} strokeWidth="4" strokeLinejoin="round" d={STONE} /></>)}
            <path fill={metal} d={glint(272, 84, 15) + glint(120, 150, 10) + glint(288, 160, 7)} />
          </>
        )}
      </>
    ),
  };
};
