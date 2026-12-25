import { sheen } from "../print/shapes";
import { at, frame, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { HOUSE, PLAN, skyline } from "./print";

const lines = frame("url(#altin)", [{ shape: "round", inset: 14, width: 2 }]);

/** Mimari çizimin önünde evler ve binalar. */
export const Poster: PosterDrawing = ({ color }) => {
  const defs = <defs>{sheen("altin", color("metal"))}</defs>;
  return {
    background: glowGround(color("glow"), color("card")),
    frame: { top: <>{defs}{lines.top}</>, bottom: <>{defs}{lines.bottom}</> },
    top: (
      <>
        {defs}
        <path transform="translate(-57 8) scale(0.56)" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="2.2" d={HOUSE + PLAN} />
        
        {at(-272, -38, 1.03, skyline(color("glow")))}
      </>
    ),
  };
};
