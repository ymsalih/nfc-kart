import type { ColorOf } from "../types";

/** Çipten kenarlara giden yollar. */
const LINES =
  "M226 92H184L160 68H-8M226 116H128L104 140H-8M226 140H196L160 176H64M226 164H206L182 188V214" +
  "M248 70V-8M285 70V-8M322 70V-8M344 92H372L408 56M344 116H408M344 140H380L408 168M344 164H352L376 188V262" +
  "M260 186V216L244 232M285 186V252M310 186V214L328 232";
/** Yolların üstündeki parlak noktalar. İş yeri adının ve kişi adının geldiği yerlere konmaz. */
const NODES = [[92, 68], [128, 116], [64, 176], [182, 214], [372, 92], [376, 116], [376, 240], [285, 230]];

/** İçinde kod işareti olan bir çip ve kenarlara uzanan devre yolları. */
export function Motif({ color }: { color: ColorOf }) {
  return (
    <g fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path stroke={color("trace")} d={LINES} />
      {NODES.map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r="6" fill={color("card")} stroke={color(index % 2 ? "neon-2" : "neon")} />
      ))}
      <rect x="226" y="70" width="118" height="116" rx="16" fill={color("card")} stroke={color("neon-2")} />
      <path strokeWidth="9" stroke={color("neon")} d="M264 108L244 128L264 148" />
      <path strokeWidth="9" stroke={color("neon-2")} d="M306 108L326 128L306 148M294 100L276 156" />
    </g>
  );
}
