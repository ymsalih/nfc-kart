import { at } from "../poster/frame";
import type { PosterDrawing } from "../types";
import { BACK, traces } from "./print";

/** Bütün devre yollarının vardığı işlemci ve üstünde kod işareti. */
export const Poster: PosterDrawing = ({ color }) => {
  const [neon, neon2] = [color("neon"), color("neon-2")];
  const pins = [-36, -12, 12, 36].flatMap((offset) => [`M${offset} -62V-78`, `M${offset} 62V78`, `M-62 ${offset}H-78`, `M62 ${offset}H78`]).join("");
  return {
    background: `radial-gradient(110% 60% at 50% 26%, ${color("trace")}, ${color("glow")} 45%, ${color("card")} 85%)`,
    top: (
      <>
        <defs>
          <linearGradient id="isaret" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={neon} /><stop offset="1" stopColor={neon2} /></linearGradient>
          <radialGradient id="isik"><stop offset="0" stopColor={neon2} stopOpacity="0.55" /><stop offset="1" stopColor={neon2} stopOpacity="0" /></radialGradient>
        </defs>
        {at(-38, 8, 0.52, traces(BACK, color))}{at(438, 8, 0.52, traces(BACK, color), 0, -1)}
        <circle cx="200" cy="138" r="150" fill="url(#isik)" />
        {at(200, 138, 1, (
          <>
            <path stroke={neon2} strokeWidth="5" strokeLinecap="round" d={pins} />
            <rect x="-62" y="-62" width="124" height="124" rx="18" fill={color("card")} stroke="url(#isaret)" strokeWidth="4" />
            <rect x="-48" y="-48" width="96" height="96" rx="9" fill={neon2} fillOpacity="0.16" stroke={neon2} strokeOpacity="0.5" strokeWidth="1.5" />
            <path fill="none" stroke="url(#isaret)" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" d="M-17 -21L-38 0L-17 21M17 -21L38 0L17 21M7 -29L-7 29" />
          </>
        ))}
      </>
    ),
  };
};
