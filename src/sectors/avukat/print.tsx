import { corner } from "../print/ornament";
import { ground, sheen } from "../print/shapes";
import { plateCard } from "../print/style";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

const GOLD = "url(#altin)";

/** Terazi, ortası (0, 0), 180 × 170. */
export function scales(fill: string) {
  const pan = (
    <>
      <path fill="none" stroke={fill} strokeWidth="3" strokeLinejoin="round" d="M66 -46L36 24M66 -46L96 24" />
      <path fill={fill} d="M33 24H99C97 38 84 46 66 46C48 46 35 38 33 24Z" />
      <circle cx="67" cy="-49" r="5" fill={fill} />
      <path fill="none" stroke={fill} strokeWidth="7" strokeLinecap="round" d="M2 -56C24 -62 44 -60 64 -50" />
    </>
  );
  return (
    <>
      {pan}
      <g transform="scale(-1 1)">{pan}</g>
      <path fill={fill} d="M0 -86L6 -76L4 -66L8 -58L5 -50V62H-5V-50L-8 -58L-4 -66L-6 -76ZM-26 64H26V70H-26ZM-34 72H34V77H-34ZM-42 79H42V85H-42Z" />
    </>
  );
}

/** Sol kenardaki yivli sütun: başlık, gövde ve basamaklı kaide. */
export const COLUMN =
  "M70 84H166M70 100H168M70 116H122M166 84C172 88 172 96 168 100M168 100C178 122 164 146 144 146C124 146 118 124 130 114C142 105 154 114 151 125C148 134 137 132 137 125" +
  "M70 132H122M70 148H132M70 162H142V148M136 162V174H70M130 174V456M84 190V442M98 190V442M112 190V442" +
  "M70 456H140V470H70M140 470H152V488H70M152 488H166V508H70";

const PATTERN = [0, 1, 2, 3, 4, 5, 6].flatMap((column) => [0, 1, 2, 3].map((row) => [98 + column * 120, 76 + row * 124 + (column % 2) * 62] as const))
  // Karekodun altındaki yazı ve köşe süsleri boş zeminde kalsın.
  .filter(([x, y]) => x !== 458 && !((x === 98 || x === 818) && (y < 100 || y > 400)));

/** İşletme sahibinin 7 numaralı kart tasarımı: ön yüzde terazi ve sütunlar, arka yüzde köşe süsleri. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const metal = color("metal");
  return (
    <>
      <defs>{sheen("altin", metal)}</defs>
      {ground(color("glow"), color("card"))}
      {side === "front" ? (
        <>
          <g fill="none" stroke={GOLD} strokeWidth="3.4">
            <rect x="58" y="58" width="800" height="484" /><rect x="70" y="70" width="776" height="460" />
          </g>
          {["", "matrix(-1 0 0 1 916 0)"].map((transform) => (
            <path key={transform} transform={transform || undefined} fill="none" stroke={GOLD} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" d={COLUMN} />
          ))}
          <g transform="translate(458 186)">{scales(GOLD)}</g>
        </>
      ) : (
        <>
          <g opacity="0.17">{PATTERN.map(([x, y]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(0.5)`}>{scales(metal)}</g>)}</g>
          {["", "matrix(-1 0 0 1 916 0)", "matrix(1 0 0 -1 0 534)", "matrix(-1 0 0 -1 916 534)"].map((transform) => (
            <g key={transform} transform={transform || undefined}><g transform="translate(58 58)">{corner(metal)}</g></g>
          ))}
          <path fill="none" stroke={GOLD} strokeWidth="3" d="M190 62H726M190 72H726M62 190V344M72 190V344M854 190V344M844 190V344" />
        </>
      )}
    </>
  );
}

const colors = (card: string, glow: string): PrintColors => ({
  card, glow, metal: "#d0a257", name: "#d9b06a", "card-ink": "#ffffff", "card-muted": "#d0a257",
});

export const print: SectorDefinition["print"] = {
  Art, label: "Hukuk Sektörü", nameStyle: plateCard.nameStyle, text: plateCard.text,
  colors: {
    bordo: colors("#430f1f", "#5e1a2e"), lacivert: colors("#0f2b62", "#193e84"),
    yesil: colors("#0c3b2a", "#124d38"), siyah: colors("#161616", "#292929"),
  },
};
