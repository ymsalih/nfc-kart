import { mix } from "../palette";
import { at, frame, glowGround } from "../poster/frame";
import { sheen } from "../print/shapes";
import type { PosterDrawing } from "../types";
import { bangle, glint, ring } from "./print";

/** Ortada tek taş yüzük, iki yanda burma bilezikler. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, metal] = [color("card"), color("metal")];
  const defs = <defs>{sheen("altin", metal)}</defs>;
  return {
    background: glowGround(color("glow"), card),
    frame: frame(metal, [{ shape: "round", inset: 12, width: 1.6 }]),
    top: (
      <>
        {defs}
        {at(8, 190, 1, bangle(86, 23, metal, card))}{at(-6, 206, 1, bangle(54, 15, metal, card))}
        {at(392, 62, 1, bangle(86, 23, metal, card))}{at(406, 46, 1, bangle(54, 15, metal, card))}
        {at(200, 138, 1.06, ring(metal, card))}
        <path fill={mix(metal, "#ffffff", 0.6)} d={glint(272, 60, 15) + glint(122, 84, 11) + glint(284, 186, 9)} />
      </>
    ),
  };
};
