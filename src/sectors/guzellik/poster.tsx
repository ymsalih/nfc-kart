import { mix } from "../palette";
import { branch } from "../print/shapes";
import { at, frame } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { FACE, sparkle } from "./print";

/** Topuz saçlı profil, yapraklar ve ışıltılar. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, metal, blush] = [color("card"), color("metal"), color("blush")];
  const lines = frame(metal, [{ shape: "square", inset: 16, width: 1.5 }]);
  return {
    background: `linear-gradient(135deg, ${card}, ${mix(card, "#ffffff", 0.5)} 45%, ${card})`,
    frame: lines,
    top: (
      <>
        <path fill={blush} fillOpacity="0.8" d="M0 0H172C176 46 140 74 104 86C70 98 34 96 0 142ZM288 0H400V212C368 220 348 190 352 158C356 124 330 108 310 84C292 62 284 32 288 0Z" />
        
        {at(42, 250, 0.98, branch(metal, 2), 8)}{at(362, 252, 0.98, branch(metal, 2), -8, -1)}
        <path fill={metal} fillOpacity="0.85" d={sparkle(136, 40, 13) + sparkle(302, 172, 14) + sparkle(276, 48, 9) + sparkle(112, 196, 9) + sparkle(322, 200, 7)} />
        <path transform="translate(-296 -66) scale(1.12)" fill="none" stroke={metal} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" d={FACE} />
      </>
    ),
    bottom: <><path fill={blush} fillOpacity="0.8" d="M0 96C40 78 92 92 116 126C134 152 142 176 140 200H0ZM400 20C366 26 350 60 330 86C304 118 262 128 248 200H400Z" /></>,
  };
};
