import { frame } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { fold } from "./print";

/** Metal çerçeve ve iki köşede kıvrım. Ortada baş harfler ya da fotoğraf durur. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, metal] = [color("card"), color("metal")];
  const lines = frame(metal, [{ shape: "square", inset: 18, width: 2 }]);
  return {
    background: `linear-gradient(150deg, ${card} 30%, ${color("glow")})`,
    frame: lines,
    top: <><g transform="matrix(-0.62 0 0 -0.62 400 372)"><path fill={card} d="M0 300L300 600H0Z" />{fold(color)}</g></>,
    bottom: <><g transform="translate(0 -88) scale(0.48)"><path fill={card} d="M0 300L300 600H0Z" />{fold(color)}</g></>,
  };
};
