import { at, frame, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { car, gauge, steel, sweep } from "./print";

const lines = frame("#85888d", [{ shape: "round", inset: 14, width: 1.8 }]);

/** Hız göstergesinin önünde spor araba, köşelerde metal kıvrımlar. */
export const Poster: PosterDrawing = ({ color }) => {
  const hot = color("hot");
  return {
    background: glowGround(color("glow"), color("card")),
    frame: lines,
    top: <><defs>{steel}</defs>{at(-104, 2, 0.66, <>{gauge(hot)}{car(hot)}</>)}{at(0, 0, 0.4, sweep(hot))}</>,
    bottom: <><defs>{steel}</defs>{at(400, 200, 0.4, sweep(hot), 180)}</>,
  };
};
