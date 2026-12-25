import { at, frame, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { bangle, coin, glint, goldLight, ringOf } from "./print";
import { isGoldCard, SHINE } from "./theme";

/** Kartın içinde kalan yarılar. */
const [LEFT, RIGHT] = [[-105, 105], [75, 285]] as const;

/** Ortada tek taş yüzük, iki yanda burma bilezikler ve ziynet altınları. */
export const Poster: PosterDrawing = ({ color }) => {
  const [card, shade] = [color("card"), color("shade")];
  return {
    background: isGoldCard(card)
      ? `linear-gradient(135deg, ${SHINE.map(([offset, stop]) => `${stop} ${offset * 100}%`).join(", ")})`
      : glowGround(color("glow"), card),
    frame: frame(isGoldCard(card) ? color("card-ink") : color("gold"), [{ shape: "round", inset: 12, width: 1.6 }]),
    top: (
      <>
        {goldLight(color("gold"))}
        {at(4, 200, 1, bangle(84, 23, shade, LEFT))}{at(-10, 214, 1, bangle(52, 15, shade, LEFT))}
        {at(396, 58, 1, bangle(84, 23, shade, RIGHT))}{at(410, 44, 1, bangle(52, 15, shade, RIGHT))}
        {at(92, 62, 1, coin(23, shade))}{at(54, 74, 1, coin(31, shade))}
        {at(306, 214, 1, coin(23, shade))}{at(346, 202, 1, coin(31, shade))}
        {at(200, 138, 1.02, ringOf(color))}
        <path fill={color("gem")} d={glint(270, 58, 14) + glint(134, 100, 9)} />
      </>
    ),
  };
};
