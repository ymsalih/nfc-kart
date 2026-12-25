import { ibanCard } from "../iban-only";
import { mix } from "../palette";
import { STONE } from "../print/ornament";
import { ground } from "../print/shapes";
import type { ColorOf, PrintSide, SectorDefinition } from "../types";
import { colors, isGoldCard, SHINE } from "./theme";

const GOLD = "url(#altin)";

/** Yukarıdan aşağı parlayan altın. Her şekil kendi ışığını alır, kartın neresinde olursa olsun donuk kalmaz. */
export const goldLight = (gold: string) => (
  <defs>
    <linearGradient id="altin" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stopColor={mix(gold, "#fff6d8", 0.62)} /><stop offset="0.42" stopColor={gold} /><stop offset="0.72" stopColor={mix(gold, "#5a3500", 0.16)} /><stop offset="1" stopColor={mix(gold, "#fff6d8", 0.3)} />
    </linearGradient>
  </defs>
);

/** Dört köşeli parıltı. */
export const glint = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

/** Burma bilezik, ortası (0, 0): birbirine sarılan altın boğumlar. Yalnızca `from` ile `to` derece arası çizilir, gerisi kartın dışındadır. */
export function bangle(radius: number, thickness: number, shade: string, [from, to]: readonly [number, number]) {
  const count = Math.round((radius * 2 * Math.PI) / (thickness * 0.62));
  return (
    <g>
      <circle r={radius} fill="none" stroke={shade} strokeWidth={thickness * 1.02} />
      {Array.from({ length: count }, (_, i) => from + (i * 360) / count).filter((angle) => angle <= to).map((angle) => (
        <g key={angle} transform={`rotate(${angle.toFixed(1)}) translate(${radius} 0) rotate(-38)`}>
          <ellipse rx={thickness * 0.6} ry={thickness * 0.25} fill={GOLD} />
          <ellipse cx={-thickness * 0.12} cy={-thickness * 0.07} rx={thickness * 0.3} ry={thickness * 0.07} fill="#ffffff" fillOpacity="0.5" />
        </g>
      ))}
    </g>
  );
}

/** Ziynet altını, ortası (0, 0): boncuklu kenar, ortada lale. Gerçek bir paranın deseni değildir. */
export function coin(r: number, shade: string) {
  return (
    <g transform={`scale(${r / 60})`}>
      <circle r="60" fill={shade} /><circle r="57.5" fill={GOLD} />
      <circle r="46" fill="none" stroke={shade} strokeWidth="1.8" />
      {/* 36 boncuk: çevrenin 36'da biri aralıklı noktalar */}
      <circle r="51.8" fill="none" stroke={shade} strokeWidth="4.2" strokeLinecap="round" strokeDasharray="0.01 9.031" />
      <g fill="none" stroke={shade} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 -30C-9 -20 -10 -8 0 4C10 -8 9 -20 0 -30ZM-15 -25C-22 -8 -14 5 0 6C14 5 22 -8 15 -25C9 -20 7 -14 6 -8M-15 -25C-9 -20 -7 -14 -6 -8M0 6V32M0 28C-14 27 -21 18 -23 7C-11 9 -3 16 0 28C3 16 11 9 23 7C21 18 14 27 0 28" />
      </g>
      <path fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2.6" strokeLinecap="round" d="M-52 -24A57 57 0 0 1 -24 -52" />
    </g>
  );
}

/** Tek taş yüzük, ortası (0, 0), yaklaşık 130 × 180. `band`: halkanın rengi. */
export function ring(band: string, card: string, gem: string, line: string) {
  return (
    <>
      <circle cy="38" r="50" fill="none" stroke={band} strokeWidth="13" />
      <path fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2.4" strokeLinecap="round" d="M-46 22A49 49 0 0 0 -22 82" />
      {/* Taşı tutan tırnaklar */}
      <path fill={band} d="M-30 -36L-18 -2H18L30 -36L20 -30L0 -8L-20 -30Z" />
      <g transform="translate(-54.4 -98) scale(0.8)">
        <path fill={card} d="M0 32L27 0H109L136 32L68 108Z" />
        <path fill={gem} fillOpacity="0.4" d="M0 32L27 0H109L136 32L68 108Z" />
        <path fill={gem} fillOpacity="0.75" d="M42 32L68 0L94 32L68 108ZM0 32L27 0L42 32Z" />
        <path fill="none" stroke={line} strokeWidth="4" strokeLinejoin="round" d={STONE} />
      </g>
    </>
  );
}

/** Halka ve taş çizgileri: altın kartta kazınmış gibi koyu, koyu kartta altın. */
export const ringOf = (color: ColorOf) => isGoldCard(color("card"))
  ? ring(color("card-ink"), color("card"), color("gem"), color("card-ink"))
  : ring(GOLD, color("card"), color("gem"), color("gem"));

const goldGround = (
  <>
    <defs>
      <linearGradient id="yaprak" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="916" y2="600">
        {SHINE.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
      </linearGradient>
    </defs>
    <rect width="916" height="600" fill="url(#yaprak)" />
  </>
);

/** Bir köşedeki iki bilezik. */
const bangles = (x: number, y: number, inner: number, shade: string, arc: readonly [number, number]) => (
  <>
    <g transform={`translate(${x} ${y})`}>{bangle(176, 46, shade, arc)}</g>
    <g transform={`translate(${x + inner} ${y - inner})`}>{bangle(112, 32, shade, arc)}</g>
  </>
);

function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [card, shade, gem] = [color("card"), color("shade"), color("gem")];
  const at = (x: number, y: number, r: number) => <g transform={`translate(${x} ${y})`}>{coin(r, shade)}</g>;
  return (
    <>
      {goldLight(color("gold"))}
      {isGoldCard(card) ? goldGround : ground(color("glow"), card)}
      {bangles(30, 540, -32, shade, [-125, 50])}
      {bangles(886, 60, 32, shade, [55, 230])}
      {side === "front" && <>{at(196, 104, 46)}{at(720, 496, 46)}</>}
      {at(116, 126, 62)}{at(800, 474, 62)}
      <path fill={gem} d={side === "front" ? glint(252, 66, 13) + glint(664, 534, 13) : glint(192, 84, 14) + glint(724, 516, 14)} />
      {side === "front" && (
        <>
          <g transform="translate(458 168)">{ringOf(color)}</g>
          <path fill={gem} d={glint(524, 84, 16) + glint(386, 120, 10)} />
        </>
      )}
    </>
  );
}

export const print: SectorDefinition["print"] = {
  ...ibanCard, Art, colors, label: "Kuyumculuk Sektörü",
};
