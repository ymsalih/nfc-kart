import { mix } from "../palette";
import { branch } from "../print/shapes";
import { at } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { avocado, heart, SPROUT_LEAVES, SPROUT_LINES } from "./print";

/** Yeni çıkmış filiz, çevresinde meyveler ve yapraklar. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, mid, light, line] = [color("card"), color("mid"), color("light"), color("line")];
  return {
    background: card,
    top: (
      <>
        <path fill={light} d="M0 0H190C194 40 168 66 124 70C84 74 78 108 46 130C28 140 10 140 0 138Z" />
        <path fill={mid} d="M250 0H400V166C366 166 354 140 344 114C332 88 308 78 284 70C262 62 248 34 250 0Z" />
        <path fill="none" stroke={mix(mid, line, 0.2)} strokeWidth="2" d="M228 0C232 46 258 66 292 78C326 88 336 100 342 130C348 160 372 180 400 184M0 158C40 166 58 150 66 128" />
        {at(48, 204, 0.8, branch(line, 3.2), 10)}
        {at(338, 70, 0.5, heart({ line, fill: mix(mid, line, 0.12), cream: card }), 8)}
        {at(344, 192, 0.46, avocado({ line, fill: mid, cream: mix(card, light, 0.5) }), 18)}
        {at(186, 222, 1.02, <><path transform="translate(5 5)" fill={mid} d={SPROUT_LEAVES} /><path fill="none" stroke={line} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" d={SPROUT_LEAVES + SPROUT_LINES} /></>)}
      </>
    ),
    bottom: <><path fill={mid} d="M0 60C36 66 58 90 60 122C62 152 92 156 124 160C150 164 170 182 172 200H0Z" /><path fill={light} d="M400 70C362 70 352 96 334 118C318 138 288 136 270 160C260 176 258 190 262 200H400Z" /></>,
  };
};
