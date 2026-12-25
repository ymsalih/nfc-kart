import { mix } from "../palette";
import { at, frame, glowGround } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { BOOK, BOOK_LINES, bulb, FORMULAS, pencil } from "./print";

const WOOD = "#b07a43";
const dark = mix(WOOD, "#000000", 0.45);
const wood = frame(WOOD, [{ shape: "square", inset: 8, width: 16 }]);
const edges = frame(dark, [{ shape: "square", inset: 16, width: 1.6 }]);

/** Ahşap çerçeveli yazı tahtası: ortada kitap, çevresinde tebeşirle yazılmış formüller. */
export const Poster: PosterDrawing = ({ color }) => {
  const [chalk, gold] = [color("chalk"), color("name")];
  const line = (x: number, y: number, scale: number, drawing: React.ReactNode, rotate = 0, width = 2.6) =>
    at(x, y, scale, <g fill="none" stroke={gold} strokeWidth={width / scale} strokeLinecap="round" strokeLinejoin="round">{drawing}</g>, rotate);
  return {
    background: glowGround(color("board-glow"), color("board")),
    frame: { top: <>{wood.top}{edges.top}</>, bottom: <>{wood.bottom}{edges.bottom}</> },
    top: (
      <>
        <path transform="translate(-14 -8) scale(0.5)" fill="none" stroke={chalk} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" d={FORMULAS} />
        <path stroke={dark} strokeWidth="1.6" d="M4 4L16 16M396 4L384 16" />
        {line(204, 150, 1.2, <><path d={BOOK} /><path strokeWidth="2" d={BOOK_LINES} /></>, 0, 4)}
        {line(338, 76, 0.56, bulb)}
        {line(346, 196, 0.5, pencil, 38)}
      </>
    ),
    bottom: (
      <>
        <path stroke={dark} strokeWidth="1.6" d="M4 196L16 184M396 196L384 184" />
        <rect x="60" y="177" width="46" height="7" rx="3" fill="#f4f2ec" /><rect x="114" y="177" width="24" height="7" rx="3" fill={gold} />
        <path fill="#3b3f42" d="M286 172H346V178H286Z" /><path fill="#cfc8b8" d="M286 178H346V184H286Z" />
      </>
    ),
  };
};
