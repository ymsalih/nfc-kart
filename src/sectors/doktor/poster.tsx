import { at } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { beat, caduceus, stethoscope, wave } from "./print";

/** Steteskop, arkasında kalp atışı, köşelerde dalgalar. */
export const Poster: PosterDrawing = ({ color }) => {
  const [deep, teal, soft] = [color("deep"), color("teal"), color("soft")];
  return {
    background: `linear-gradient(160deg, ${color("card")}, #ffffff 45%, ${color("card")})`,
    top: (
      <>
        {at(0, 0, 0.5, wave(deep, teal))}
        {at(340, 82, 0.62, caduceus(soft))}
        <path fill="none" stroke={teal} strokeWidth="3" strokeLinejoin="round" d={beat(0, 78, 200, 196, 0.5) + beat(200, 322, 400, 196, 0.5)} />
        {at(134, 34, 1.18, stethoscope("#8b979f", deep))}
      </>
    ),
    bottom: at(400, 200, 0.5, wave(deep, teal), 180),
  };
};
