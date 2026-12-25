import { mix } from "../palette";
import { at, frame, glowGround } from "../poster/frame";
import { sheen } from "../print/shapes";
import type { PosterDrawing } from "../types";
import { grain, lamp, plant, sofa } from "./print";

/** Koltuk, lamba ve bitkiyle bir oturma odası, arkada ahşap damarları. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, metal] = [color("card"), color("metal")];
  return {
    background: glowGround(color("glow"), card),
    frame: frame(metal, [{ shape: "round", inset: 12, width: 1.6 }]),
    top: (
      <>
        <defs>{sheen("ahsap", metal)}</defs>
        <path fill="none" stroke={metal} strokeOpacity="0.16" strokeWidth="1.8" d={grain(30, 60, 9, 13) + grain(385, 250, 9, 13)} />
        {at(342, 214, 0.82, lamp(mix(metal, "#ffffff", 0.45)))}
        {at(194, 140, 0.82, sofa(card))}
        {at(52, 214, 0.8, plant(card))}
        <path stroke="url(#ahsap)" strokeWidth="3" strokeLinecap="round" d="M20 215.500H380" />
      </>
    ),
  };
};
