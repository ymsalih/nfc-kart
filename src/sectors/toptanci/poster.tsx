import { mix } from "../palette";
import { facet } from "../print/shapes";
import { at, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { forklift, world } from "./print";

/** Dünyaya giden yolların önünde koliler ve forklift. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, amber, line] = [color("card"), color("amber"), color("line-art")];
  const piece = facet({ main: amber, top: mix(amber, "#b35a00", 0.35), left: mix(card, line, 0.5) });
  return {
    background: glowGround(color("glow"), card),
    top: (
      <>
        <g opacity="0.5">{at(-130, 14, 0.64, world(line, amber))}</g>
        {at(210, 228, 0.98, forklift(amber))}
        {at(0, 0, 0.36, piece)}
      </>
    ),
    bottom: at(400, 200, 0.44, piece, 180),
  };
};
