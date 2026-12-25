import { sheen } from "../print/shapes";
import { at, frame, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { comb, pole, razor, scissors } from "./print";

const lines = frame("url(#altin)", [{ shape: "notch", inset: 13, width: 2 }, { shape: "square", inset: 20, width: 1.3 }]);

/** Berber direği, makas, taraklar ve ustura. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, glow] = [color("card"), color("glow")];
  const defs = <defs>{sheen("altin", color("metal"))}</defs>;
  return {
    background: glowGround(glow, card),
    frame: { top: <>{defs}{lines.top}</>, bottom: <>{defs}{lines.bottom}</> },
    top: (
      <>
        {defs}
        {at(-13, -24, 0.52, pole())}
        {at(138, 122, 0.98, comb(card))}{at(248, 122, 0.98, comb(card), 0, -1)}
        {at(193, 142, 1.12, scissors(glow))}
        {at(346, 142, 0.6, razor(-16, 14, card))}
      </>
    ),
  };
};
