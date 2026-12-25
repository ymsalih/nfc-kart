import { mix } from "../palette";
import { at, frame } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { bezel, fold } from "./print";

/** Metal çerçeve, iki köşede katlanmış kâğıt. Çentikli halkanın içinde baş harfler ya da fotoğraf durur. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, metal] = [color("card"), color("metal")];
  return {
    background: `linear-gradient(150deg, ${mix(card, "#000000", 0.16)}, ${color("glow")} 45%, ${card})`,
    frame: frame(metal, [{ shape: "square", inset: 13, width: 2 }, { shape: "square", inset: 19, width: 0.8 }]),
    top: <>{at(400, 282, 0.47, fold(color), 180)}{at(200, 134, 0.98, bezel(color))}</>,
    bottom: at(0, 56, 0.24, fold(color)),
  };
};
