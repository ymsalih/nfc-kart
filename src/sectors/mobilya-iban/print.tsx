import { ibanCard } from "../iban-only";
import { mix } from "../palette";
import { ground, sheen } from "../print/shapes";
import type { ColorOf, PrintSide, SectorDefinition } from "../types";
import { palettes } from "./theme";

const WOOD = "url(#ahsap)";

/** Kapitone koltuk, ortası (0, 0), ayakları y = 88'de. */
export function sofa(card: string) {
  const arm = <path fill={WOOD} stroke={card} strokeWidth="4" d="M-134 74V-6Q-134 -28 -113 -28Q-92 -28 -92 -6V74Z" />;
  const leg = <path fill={WOOD} d="M-122 76H-104L-108 90H-116Z" />;
  return (
    <>
      {leg}<g transform="scale(-1 1)">{leg}</g>
      <path fill={WOOD} d="M-98 30V-44Q-98 -66 -76 -66Q0 -80 76 -66Q98 -66 98 -44V30Z" />
      {/* Kapitone dikişleri ve düğmeleri */}
      <path fill="none" stroke={card} strokeOpacity="0.5" strokeWidth="2.2" d="M-80 -58L-48 -24L-16 -58L16 -24L48 -58L80 -24M80 -58L48 -24L16 -58L-16 -24L-48 -58L-80 -24M-80 -24L-60 2M80 -24L60 2M-48 -24L-24 2M48 -24L24 2M-16 -24L-32 2M16 -24L32 2" />
      <g fill={card}>{[-48, -16, 16, 48].map((x) => <circle key={x} cx={x} cy="-24" r="3.4" />)}{[-32, 0, 32].map((x) => <circle key={x} cx={x} cy="-41" r="3.4" />)}</g>
      <rect x="-94" y="40" width="188" height="36" fill={WOOD} />
      <g fill={WOOD} stroke={card} strokeWidth="4">
        <rect x="-94" y="2" width="94" height="36" rx="11" /><rect y="2" width="94" height="36" rx="11" />
      </g>
      {arm}<g transform="scale(-1 1)">{arm}</g>
      <g fill="none" stroke={card} strokeOpacity="0.55" strokeWidth="2.6"><path d="M-122 66V-4Q-122 -17 -113 -17" /><path d="M122 66V-4Q122 -17 113 -17" /></g>
    </>
  );
}

/** Kavisli ayaklı lamba. Ayağı (0, 0), başlığı sola uzanır. `light`: aşağı vuran ışık. */
export function lamp(light: string) {
  return (
    <>
      <path fill={light} fillOpacity="0.16" d="M-128 -166L-178 0H-34L-84 -166Z" />
      <path fill="none" stroke={WOOD} strokeWidth="5.5" strokeLinecap="round" d="M0 -4V-120C0 -218 -106 -236 -106 -196" />
      <path fill={WOOD} d="M-140 -164C-138 -188 -124 -200 -106 -200C-88 -200 -74 -188 -72 -164Z" />
      <ellipse cx="-106" cy="-164" rx="34" ry="5" fill={light} />
      <path fill={WOOD} d="M-26 0Q-22 -9 0 -9Q22 -9 26 0Z" />
    </>
  );
}

const LEAF = "M0 0C-17 -20 -15 -50 0 -72C15 -50 17 -20 0 0Z";
/** Saksıda bitki, tabanı (0, 0). */
export function plant(card: string) {
  return (
    <>
      {([[-58, 0.82], [58, 0.82], [-30, 1.02], [30, 1.02], [0, 1.2]] as const).map(([angle, size]) => (
        <g key={angle} transform={`translate(0 -48) rotate(${angle}) scale(${size})`}>
          <path fill={WOOD} stroke={card} strokeWidth="3" d={LEAF} /><path stroke={card} strokeOpacity="0.6" strokeWidth="2" d="M0 -6V-56" />
        </g>
      ))}
      <path fill={WOOD} stroke={card} strokeWidth="3" d="M-28 -52H28L20 0H-20Z" />
      <path stroke={card} strokeOpacity="0.5" strokeWidth="2.4" d="M-26 -40H26" />
    </>
  );
}

/** Ahşap damarları: aynı budağın çevresinde genişleyen halkalar. */
export function grain(x: number, y: number, count: number, step = 17) {
  return Array.from({ length: count }, (_, i) => {
    const [a, b] = [22 + i * step * 2.1, 7 + i * step];
    return `M${x - a} ${y}C${x - a * 0.62} ${y - b * 1.22} ${x + a * 0.5} ${y - b * 1.06} ${x + a} ${y}C${x + a * 0.58} ${y + b * 1.12} ${x - a * 0.56} ${y + b * 1.2} ${x - a} ${y}Z`;
  }).join("");
}

function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [card, metal] = [color("card"), color("metal")];
  const light = mix(metal, "#ffffff", 0.45);
  return (
    <>
      <defs>{sheen("ahsap", metal)}</defs>
      {ground(color("glow"), card)}
      <path fill="none" stroke={metal} strokeOpacity="0.17" strokeWidth="2.6" d={grain(80, 470, 13) + grain(850, 130, 13)} />
      <rect x="60" y="60" width="796" height="480" rx="17" fill="none" stroke={WOOD} strokeWidth="3.6" />
      {side === "front" ? (
        <g transform="translate(458 178) scale(0.8)">
          <g transform="translate(206 90)">{lamp(light)}</g>
          {sofa(card)}
          <g transform="translate(-186 90)">{plant(card)}</g>
          <path stroke={WOOD} strokeWidth="4" strokeLinecap="round" d="M-250 92H250" />
        </g>
      ) : (
        <>
          <g transform="translate(196 440) scale(1.15)">{plant(card)}</g>
          <g transform="translate(772 440) scale(1.15)">{lamp(light)}</g>
          <path stroke={WOOD} strokeWidth="4" strokeLinecap="round" d="M112 442H280M628 442H810" />
        </>
      )}
    </>
  );
}

export const print: SectorDefinition["print"] = {
  ...ibanCard, Art, label: "Mobilya Sektörü",
  colors: Object.fromEntries(palettes.map(({ id, variables }) => [id, { plate: mix(variables.metal!, "#000000", id === "keten" ? 0 : 0.35) }])),
};
