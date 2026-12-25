import { mix } from "../palette";
import { facet } from "../print/shapes";
import { at, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { forklift, network } from "./print";

/** Dağıtım ağının önünde koliler ve forklift. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, amber, line] = [color("card"), color("amber"), color("line-art")];
  const piece = facet({ main: amber, top: mix(amber, "#b35a00", 0.35), left: mix(card, line, 0.5) });
  return {
    background: glowGround(color("glow"), card),
    top: (
      <>
        {at(400, 268, 0.52, network(line, amber), 180)}
        {at(-267, -46, 1.02, forklift(amber, card))}
        {at(0, 0, 0.44, piece)}
      </>
    ),
    bottom: <>{at(0, -112, 0.52, network(line, amber))}{at(400, 200, 0.5, piece, 180)}</>,
  };
};
