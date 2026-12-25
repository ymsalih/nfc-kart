import { mix } from "../palette";
import { ground, sheen } from "../print/shapes";
import { plateCard } from "../print/style";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

const POINTS = 180;
/** Banknotlardaki gibi iç içe dönen tek çizgi. `petals`: yaprak sayısı, `r`: orta yarıçap, `wave`: dalga boyu. */
function rosette(petals: number, r: number, wave: number, phase = 0) {
  const points = Array.from({ length: POINTS }, (_, i) => {
    const angle = (i / POINTS) * 2 * Math.PI;
    const radius = r + wave * Math.cos(petals * angle + phase);
    return `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

/** Ortası (0, 0), yarıçapı 100: iç içe rozetler, ortasında kartı okutan dalgalar. */
export function emblem(metal: string, card: string) {
  return (
    <>
      <g fill="none" stroke={metal} strokeLinejoin="round">
        <path strokeWidth="1.5" d={[0, 1.05, 2.1, 3.14, 4.19, 5.24].map((phase) => rosette(12, 82, 16, phase)).join("")} />
        <path strokeWidth="2.4" d={rosette(24, 100, 3)} />
      </g>
      <circle r="58" fill={card} stroke={metal} strokeWidth="3" />
      <circle r="51" fill="none" stroke={metal} strokeWidth="1.4" strokeDasharray="1 5" strokeLinecap="round" />
      <path fill="none" stroke={metal} strokeWidth="6.5" strokeLinecap="round" d="M-17 -13A20 20 0 0 1 -17 13M-1 -24A36 36 0 0 1 -1 24M15 -34A52 52 0 0 1 15 34" />
    </>
  );
}

/** Kenardan kenara akan ince çizgi demeti, 916 geniş. */
export const RIBBON = Array.from({ length: 15 }, (_, i) => `M0 ${i * 9}C200 ${120 - i * 13} 330 ${-70 + i * 17} 520 ${40 + i * 5}S780 ${150 - i * 12} 916 ${i * 8}`).join("");

/** Her mesleğe uyan tasarım: rozet ve kurdele gibi akan çizgiler. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [metal, card] = [color("metal"), color("card")];
  return (
    <>
      <defs>{sheen("altin", metal)}</defs>
      {ground(color("glow"), card)}
      <g fill="none" stroke={metal} strokeOpacity="0.5" strokeWidth="1.5">
        <path transform="translate(0 -44)" d={RIBBON} /><path transform="translate(916 644) rotate(180)" d={RIBBON} />
      </g>
      <rect x="60" y="60" width="796" height="480" rx="17" fill="none" stroke="url(#altin)" strokeWidth="3.6" />
      {side === "front" && <g transform="translate(458 178) scale(0.92)">{emblem(metal, card)}</g>}
    </>
  );
}

const colors = (card: string): PrintColors => ({
  card, glow: mix(card, "#ffffff", 0.12), metal: "#d9bf86", name: "#ecd9ab", "card-ink": "#ffffff", "card-muted": "#e0cc9c", plate: "#b8995a",
});

export const print: SectorDefinition["print"] = {
  ...plateCard, Art, label: "Kişiye Özel",
  colors: { yesil: colors("#0a5030"), lacivert: colors("#12357e"), kiremit: colors("#7c2c12"), antrasit: colors("#2d2e31") },
};
