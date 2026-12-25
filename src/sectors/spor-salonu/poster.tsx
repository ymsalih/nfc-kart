import { facet } from "../print/shapes";
import { at, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { dumbbell } from "./print";

/** Çapraz dambıllar, arkasında nabız çizgisi, köşelerde kesik parçalar. */
export const Poster: PosterDrawing = ({ color }) => {
  const hot = color("hot");
  const steel = "#8d9096";
  const piece = facet({ main: hot, top: "#3d3f43", left: "#3d3f43" });
  return {
    background: glowGround("#323235", color("card")),
    top: (
      <>
        <defs>
          <pattern id="karbon" width="12" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
            <path fill="#ffffff" fillOpacity="0.055" d="M0 0H6V3.4H0ZM6 4H12V7.4H6Z" />
          </pattern>
          <linearGradient id="sil" x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stopColor="#ffffff" /><stop offset="1" stopColor="#000000" /></linearGradient>
          <mask id="inis"><rect width="400" height="300" fill="url(#sil)" /></mask>
        </defs>
        <rect width="400" height="300" fill="url(#karbon)" mask="url(#inis)" />
        <path fill="none" stroke={hot} strokeWidth="3.4" strokeLinejoin="round" d="M0 142H34L42 124L54 176L68 92L82 152L90 134L98 142H302L310 134L318 152L332 92L346 176L358 124L366 142H400" />
        {at(200, 142, 1.12, dumbbell(hot, steel), 45)}{at(200, 142, 1.12, dumbbell(hot, steel), -45)}
        {at(0, 0, 0.5, piece)}
      </>
    ),
    bottom: at(400, 200, 0.5, piece, 180),
  };
};
