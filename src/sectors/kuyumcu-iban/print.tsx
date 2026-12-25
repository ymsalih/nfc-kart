import { contrastRatio } from "@/lib/contrast";
import { ibanCard } from "../iban-only";
import { palettes } from "../kuyumcu/theme";
import { mix } from "../palette";
import { STONE } from "../print/ornament";
import { ground, sheen } from "../print/shapes";
import type { ColorOf, PrintSide, SectorDefinition } from "../types";

const GOLD = "url(#altin)";

/** Dört köşeli parıltı. */
export const glint = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

/** Burma bilezik, ortası (0, 0): birbirine sarılan altın boğumlar. */
export function bangle(radius: number, thickness: number, metal: string, card: string) {
  const count = Math.round((radius * 2 * Math.PI) / (thickness * 0.62));
  return (
    <g>
      <circle r={radius} fill="none" stroke={mix(metal, card, 0.55)} strokeWidth={thickness * 0.9} />
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`rotate(${((i * 360) / count).toFixed(2)}) translate(${radius} 0) rotate(-38)`}>
          <ellipse rx={thickness * 0.62} ry={thickness * 0.27} fill={GOLD} />
          <ellipse cx={-thickness * 0.12} cy={-thickness * 0.07} rx={thickness * 0.3} ry={thickness * 0.07} fill="#ffffff" fillOpacity="0.38" />
        </g>
      ))}
    </g>
  );
}

/** Tek taş yüzük, ortası (0, 0), yaklaşık 130 × 180. */
export function ring(metal: string, card: string) {
  const light = mix(metal, "#ffffff", 0.7);
  // Açık renkli kartta taşın çizgileri de koyudur.
  const edge = contrastRatio(light, card) >= 2 ? light : metal;
  return (
    <>
      <circle cy="38" r="50" fill="none" stroke={GOLD} strokeWidth="13" />
      <path fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2.4" strokeLinecap="round" d="M-46 22A49 49 0 0 0 -22 82" />
      {/* Taşı tutan tırnaklar */}
      <path fill={GOLD} d="M-30 -36L-18 -2H18L30 -36L20 -30L0 -8L-20 -30Z" />
      <g transform="translate(-54.4 -98) scale(0.8)">
        <path fill={card} d="M0 32L27 0H109L136 32L68 108Z" />
        <path fill={light} fillOpacity="0.3" d="M0 32L27 0H109L136 32L68 108Z" />
        <path fill={light} fillOpacity="0.55" d="M42 32L68 0L94 32L68 108ZM0 32L27 0L42 32Z" />
        <path fill="none" stroke={edge} strokeWidth="4" strokeLinejoin="round" d={STONE} />
      </g>
    </>
  );
}

function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [card, metal] = [color("card"), color("metal")];
  return (
    <>
      <defs>{sheen("altin", metal)}</defs>
      {ground(color("glow"), card)}
      <g transform="translate(30 540)">{bangle(176, 44, metal, card)}</g>
      <g transform="translate(-2 572)">{bangle(116, 30, metal, card)}</g>
      <g transform="translate(886 60)">{bangle(176, 44, metal, card)}</g>
      <g transform="translate(918 28)">{bangle(116, 30, metal, card)}</g>
      <path fill={mix(metal, "#ffffff", 0.5)} d={glint(214, 110, 20) + glint(262, 166, 10) + glint(700, 486, 20) + glint(652, 440, 10)} />
      {side === "front" && (
        <>
          <g transform="translate(458 168)">{ring(metal, card)}</g>
          <path fill={mix(metal, "#ffffff", 0.6)} d={glint(520, 84, 15) + glint(388, 118, 9)} />
        </>
      )}
    </>
  );
}

export const print: SectorDefinition["print"] = {
  ...ibanCard, Art, label: "Kuyumculuk Sektörü",
  colors: Object.fromEntries(palettes.map(({ id, variables }) => [id, { plate: mix(variables.metal!, "#000000", variables.card === "#f3ecdf" ? 0 : 0.28) }])),
};
