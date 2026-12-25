import { sheen } from "../print/shapes";
import { at, frame, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { COLUMN, scales } from "./print";

const GOLD = "url(#altin)";
const lines = frame(GOLD, [{ shape: "square", inset: 14, width: 1.6 }, { shape: "square", inset: 20, width: 1.6 }]);

/** İki sütunun arasında terazi. */
export const Poster: PosterDrawing = ({ color }) => {
  const defs = <defs>{sheen("altin", color("metal"))}</defs>;
  const column = <path fill="none" stroke={GOLD} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" d={COLUMN} />;
  return {
    background: glowGround(color("glow"), color("card")),
    frame: { top: <>{defs}{lines.top}</>, bottom: <>{defs}{lines.bottom}</> },
    top: <>{defs}{at(0, -10, 0.48, column)}{at(400, -10, 0.48, column, 0, -1)}{at(200, 136, 1.1, scales(GOLD))}</>,
  };
};
