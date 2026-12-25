import { at, frame, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { emblem, RIBBON } from "./print";

/** Akan çizgilerin önünde rozet. */
export const Poster: PosterDrawing = ({ color }) => {
  const metal = color("metal");
  const lines = frame(metal, [{ shape: "round", inset: 14, width: 1.7 }]);
  const ribbon = <path fill="none" stroke={metal} strokeOpacity="0.5" strokeWidth="1.8" d={RIBBON} />;
  return {
    background: glowGround(color("glow"), color("card")),
    frame: lines,
    top: <>{at(0, 100, 0.56, ribbon)}{at(200, 138, 0.98, emblem(metal, color("card")))}</>,
    bottom: <>{at(400, 200, 0.44, ribbon, 180)}</>,
  };
};
