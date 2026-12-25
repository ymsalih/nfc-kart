import { mix } from "../palette";
import { plateCard } from "../print/style";
import { facets, ground } from "../print/shapes";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

/** Paletin üstünde dört koli ve onları taşıyan forklift. */
export function forklift(amber: string, card: string) {
  return (
    <>
      <path fill={amber} d="M308 104H376V170H308ZM382 104H450V170H382ZM308 176H376V236H308ZM382 176H450V236H382ZM302 241H456V249H302ZM310 249H328V258H310ZM370 249H388V258H370ZM430 249H448V258H430ZM302 258H456V265H302Z" />
      <path fill={card} d="M335 104H349V119H335ZM409 104H423V119H409ZM335 176H349V190H335ZM409 176H423V190H409ZM354 158H369V163H354ZM428 158H443V163H428ZM354 224H369V229H354ZM428 224H443V229H428Z" />
      <path fill="none" stroke={amber} strokeWidth="6" strokeLinejoin="round" d="M460 254H474V160" />
      <rect x="481" y="104" width="9" height="152" rx="3" fill={amber} />
      <path fill="none" stroke={amber} strokeWidth="9" strokeLinejoin="round" d="M510 206L532 124C533 119 536 117 541 117H583C589 117 592 120 592 126V196" />
      <path fill={amber} d="M497 208C497 204 500 202 504 202H538L548 218H572L582 194H610C617 194 621 198 621 205V244C621 248 618 251 614 251H497Z" />
      <path fill="none" stroke={amber} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" d="M524 202L532 176M524 170L540 180M584 168V190C584 196 580 198 575 198H558" />
      {[[519, 247, 22], [598, 249, 19]].map(([x, y, r]) => (
        <g key={x}><circle cx={x} cy={y} r={r! + 5} fill={card} /><circle cx={x} cy={y} r={r! - 4} fill="none" stroke={amber} strokeWidth="8" /><circle cx={x} cy={y} r="4.5" fill={amber} /></g>
      ))}
    </>
  );
}

/** Dağıtım ağı: ince kareler, oklar ve yaylar. Sol alt köşe için çizilir. */
export function network(line: string, amber: string) {
  return (
    <>
      <path stroke={line} strokeOpacity="0.35" strokeWidth="1.6" d="M0 370H230M0 470H250M108 330V600M146 340V600M184 360V580M222 400V560M0 330H190" />
      <path fill="none" stroke={line} strokeOpacity="0.8" strokeWidth="4" d="M66 600V340M0 530H250M0 408H100C146 408 180 440 184 490M66 452C104 456 130 474 152 502M0 452H66" />
      <path fill={line} d="M66 318L54 344H78ZM272 530L246 518V542ZM76 408L98 397V419ZM164 516L140 506L154 490Z" />
      <circle cx="66" cy="530" r="15" fill={amber} />
    </>
  );
}

/** Dünya haritası, 57 × 24 kare. Her satırda [ilk, son] sütunlar. */
const LAND: [number, number][][] = [
  [[9, 15], [17, 23], [29, 29], [42, 43]], [[7, 13], [18, 23], [36, 36], [40, 45]], [[2, 13], [15, 16], [19, 22], [29, 31], [33, 54]], [[1, 13], [16, 16], [19, 20], [24, 24], [28, 54]],
  [[2, 2], [6, 11], [14, 16], [26, 26], [28, 49], [52, 52]], [[7, 16], [26, 26], [28, 49], [52, 52]], [[7, 16], [27, 48]], [[7, 14], [26, 26], [29, 29], [31, 47], [49, 49]],
  [[8, 14], [26, 28], [33, 46], [48, 48]], [[9, 12], [14, 14], [25, 46]], [[10, 11], [14, 14], [24, 35], [38, 45]], [[11, 13], [16, 16], [24, 34], [39, 40], [42, 44], [46, 46]],
  [[13, 13], [15, 17], [25, 35], [39, 39], [43, 44], [47, 47]], [[15, 18], [26, 34], [40, 40], [43, 43], [45, 45]], [[14, 19], [29, 33], [43, 43], [45, 46], [48, 48]], [[14, 21], [29, 33], [44, 45], [49, 50]],
  [[15, 21], [29, 33], [48, 48], [50, 50]], [[16, 20], [29, 32], [34, 34], [47, 50]], [[16, 20], [29, 32], [34, 34], [45, 51]], [[16, 19], [30, 32], [45, 51]], [[16, 18], [30, 31], [46, 46], [49, 51]],
  [[15, 17], [50, 50], [55, 55]], [[15, 16], [54, 54]], [[15, 16]],
];
/** Her kare dört küçük noktadır. */
const MAP = LAND.flatMap((ranges, row) => ranges.flatMap(([from, to]) => Array.from({ length: to - from + 1 }, (_, i) => {
  const [x, y] = [62 + (from + i) * 14, 92 + row * 16];
  return [[0, 0], [7, 0], [0, 8], [7, 8]].map(([dx, dy]) => `M${x + dx!} ${y + dy!}h5v5.6h-5z`).join("");
}))).join("");

function globe(amber: string, card: string) {
  return (
    <g transform="translate(752 168)">
      <circle r="70" fill={card} />
      <g fill="none" stroke={amber} strokeWidth="5.5">
        <circle r="70" /><ellipse rx="33" ry="70" /><path d="M0 -70V70M-70 0H70M-60 -36C-26 -24 26 -24 60 -36M-60 36C-26 24 26 24 60 36" />
      </g>
      <g fill={amber} stroke={card} strokeWidth="4" strokeLinejoin="round">
        <path d="M2 -12C16 -42 42 -58 68 -62L64 -76L100 -56L78 -26L73 -42C46 -40 22 -30 2 -12Z" />
        <path transform="rotate(180)" d="M2 -12C16 -42 42 -58 68 -62L64 -76L100 -56L78 -26L73 -42C46 -40 22 -30 2 -12Z" />
      </g>
    </g>
  );
}

/** İşletme sahibinin 6 numaralı kart tasarımı: ön yüzde koliler ve forklift, arka yüzde dünya haritası. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [card, amber, line] = [color("card"), color("amber"), color("line-art")];
  const fold = mix(card, line, 0.5);
  return (
    <>
      {ground(color("glow"), card)}
      {side === "front" ? (
        <>
          {network(line, amber)}
          <g transform="rotate(180 458 300)">{network(line, amber)}</g>
          {forklift(amber, card)}
        </>
      ) : (
        <>
          <path fill={line} fillOpacity="0.6" d={MAP} />
          {globe(amber, card)}
        </>
      )}
      {facets({ main: amber, top: side === "front" ? mix(amber, "#b35a00", 0.35) : fold, left: fold })}
    </>
  );
}

const colors = (card: string, glow: string, line: string): PrintColors => ({
  card, glow, amber: "#f2a52c", action: "#f2a52c", "line-art": line, "card-ink": "#ffffff", "card-muted": "#eef2f7", plate: "#e2941d",
});

export const print: SectorDefinition["print"] = {
  ...plateCard, Art, label: "Toptan Ticaret Sektörü",
  colors: {
    mavi: colors("#0e2f57", "#174273", "#5b8dc4"), yesil: colors("#0c4030", "#125641", "#57a487"),
    kiremit: colors("#5c2410", "#77321a", "#c98564"), grafit: colors("#2a3241", "#394357", "#8492aa"),
  },
};
