import { mix } from "../palette";
import { branch } from "../print/shapes";
import { bandCard } from "../print/style";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

export const SPROUT_LEAVES = "M8 -40C-6 -88 22 -138 104 -164C112 -98 86 -44 8 -40ZM-5 -34C-48 -34 -78 -62 -80 -114C-36 -112 -5 -80 -5 -34Z";
export const SPROUT_LINES = "M0 0C-1 -20 2 -32 8 -40M8 -40C32 -80 60 -112 88 -140M28 -72L30 -100M50 -98L54 -124M36 -84L64 -86M60 -110L86 -110M0 0C1 -14 -1 -24 -5 -34M-5 -34C-22 -60 -44 -84 -64 -100M-24 -60L-46 -62M-40 -80L-42 -98";

const LEAF = "M0 0C-34 -14 -46 -66 -10 -122C30 -76 32 -24 0 0Z";
const LEAF_VEINS = "M6 22C2 8 0 4 0 0C0 -40 -4 -80 -10 -112M0 -26L-22 -48M0 -26L18 -46M-2 -54L-24 -74M-2 -54L14 -72M-5 -80L-18 -94";
/** Dalgalı kenarlı marul yaprağı. */
const LETTUCE =
  "M0 80C-14 78 -26 74 -30 58C-54 64 -70 44 -58 26C-80 18 -84 -8 -64 -18C-80 -38 -64 -62 -42 -56C-42 -80 -14 -90 0 -76C14 -90 42 -80 42 -56C64 -62 80 -38 64 -18C84 -8 80 18 58 26C70 44 54 64 30 58C26 74 14 78 0 80Z";
const LETTUCE_VEINS = "M0 104V-56M0 50L-32 30M0 50L32 30M0 20L-42 -2M0 20L42 -2M0 -10L-34 -34M0 -10L34 -34";
const APPLE = "M0 -34C-20 -50 -60 -46 -62 -4C-64 36 -36 64 -16 62C-6 60 6 60 16 62C36 64 64 36 62 -4C60 -46 20 -50 0 -34Z";
const APPLE_LINES = "M0 -34C0 -48 4 -58 10 -64M8 -56C-4 -78 -26 -82 -40 -78C-34 -60 -18 -50 2 -52M8 -56C20 -78 42 -80 54 -74C46 -58 30 -50 8 -56M46 -4C46 14 40 28 32 36M-46 -4C-46 6 -44 14 -42 20";
const AVOCADO = "M0 -84C24 -84 34 -58 42 -28C50 0 60 18 60 42C60 76 32 96 0 96C-32 96 -60 76 -60 42C-60 18 -50 0 -42 -28C-34 -58 -24 -84 0 -84Z";
const HEART = "M0 84C-62 40 -88 8 -88 -30C-88 -64 -62 -82 -38 -82C-18 -82 -4 -70 0 -56C4 -70 18 -82 38 -82C62 -82 88 -64 88 -30C88 8 62 40 0 84Z";

type Paint = { line: string; fill?: string; cream?: string };

export const avocado = ({ line, fill = "none", cream = "none" }: Paint) => (
  <g stroke={line} strokeWidth="4">
    <path fill={fill} d={AVOCADO} />
    <path fill={cream} transform="translate(0 2) scale(0.8)" d={AVOCADO} />
    <circle cy="42" r="24" fill={fill} />
    <path fill="none" stroke={cream === "none" ? line : cream} strokeWidth="3" strokeLinecap="round" d="M-12 38C-10 30 -6 28 0 27" />
  </g>
);

/** Çevresine mezura dolanmış kalp. */
export const heart = ({ line, fill, cream }: Required<Paint>) => (
  <g stroke={line} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <path fill={fill} d={HEART} />
    <path fill="none" stroke={cream} strokeWidth="6" d="M-66 -34C-66 -50 -56 -60 -44 -62" />
    <path fill={cream} d="M72 14L104 24L98 36L108 50L70 42Z" />
    <path fill={cream} d="M-94 4C-40 22 34 14 90 -28C98 -18 98 -4 92 4C38 46 -38 52 -92 36C-98 26 -98 14 -94 4Z" />
    <path fill="none" strokeWidth="3" d="M-78 10V22M-62 13V20M-46 16V28M-30 17V24M-14 17V29M2 16V23M18 13V25M34 8V15M50 1V13M66 -9V-2M80 -18V-8" />
  </g>
);

/** İşletme sahibinin 8 numaralı kart tasarımı: ön yüzde filiz, arka yüzde yapraklar ve meyveler. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [card, mid, light, back, line] = [color("card"), color("mid"), color("light"), color("back"), color("line")];
  const soft = mix(line, back, 0.35);
  const at = (x: number, y: number, rotate: number, scale: number, shape: React.ReactNode, flip = 1) => (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale * flip} ${scale})`}>{shape}</g>
  );
  if (side === "front") {
    return (
      <>
        <rect width="916" height="600" fill={card} />
        <path fill={light} d="M0 0H312C318 66 276 112 204 116C136 120 124 176 72 212C44 230 16 226 0 222ZM916 384C852 384 832 424 802 462C772 498 718 492 686 532C666 558 664 580 668 600H916Z" />
        <path fill={mid} d="M606 0H916V266C860 266 838 224 820 182C800 140 760 122 700 114C648 106 604 62 606 0ZM0 322C62 332 102 374 106 432C110 482 162 492 222 498C272 504 312 542 318 600H0Z" />
        <path fill="none" stroke={mix(mid, line, 0.2)} strokeWidth="3" d="M568 0C574 82 636 108 700 124C772 144 802 162 814 212C824 260 862 288 916 292M0 262C72 280 98 330 102 398C108 470 152 502 202 514C234 524 248 562 252 600M916 340C856 346 808 382 798 440C788 480 738 478 688 502C648 522 632 562 638 600" />
        {at(92, 244, 14, 0.92, branch(line, 3.4))}
        {at(88, 556, 12, 0.6, branch(line, 3.4))}
        {at(776, 148, 4, 0.84, heart({ line, fill: mix(mid, line, 0.12), cream: card }))}
        {at(808, 462, 24, 0.84, avocado({ line, fill: mid, cream: mix(card, light, 0.5) }))}
        <path transform="translate(452 266)" fill={mid} d={SPROUT_LEAVES} />
        <path transform="translate(446 260)" fill="none" stroke={line} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" d={SPROUT_LEAVES + SPROUT_LINES} />
      </>
    );
  }
  const outline = (d: string, fill = "none") => <path fill={fill} stroke={soft} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" d={d} />;
  const lettuce = <>{outline(LETTUCE)}{outline(LETTUCE_VEINS)}</>;
  const leaf = <>{outline(LEAF, mix(back, line, 0.22))}{outline(LEAF_VEINS)}</>;
  const apple = <>{outline(APPLE, back)}{outline(APPLE_LINES)}</>;
  const seed = (x: number, y: number, r: number) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.72} transform={`rotate(-35 ${x} ${y})`} fill="none" stroke={soft} strokeWidth="3" />;
  return (
    <>
      <defs>
        <radialGradient id="zemin" gradientUnits="userSpaceOnUse" cx="458" cy="230" r="560"><stop offset="0" stopColor={mix(back, "#ffffff", 0.16)} /><stop offset="1" stopColor={back} /></radialGradient>
      </defs>
      <rect width="916" height="600" fill="url(#zemin)" />
      {at(108, 100, -38, 1, lettuce)}
      {at(206, 34, 160, 0.72, lettuce)}
      {at(258, 14, 156, 0.74, leaf)}
      {at(24, 236, 58, 0.8, leaf)}
      {at(118, 352, -44, 0.92, leaf)}
      {at(76, 432, -8, 0.88, lettuce)}
      {at(180, 440, 0, 0.8, apple)}
      {at(256, 494, 18, 0.62, leaf)}
      {at(802, 92, 32, 1, lettuce)}
      {at(652, 128, 34, 0.74, branch(soft, 4))}
      {at(908, 330, -52, 0.86, branch(soft, 4))}
      {at(906, 372, -72, 0.7, leaf)}
      {at(744, 436, 0, 0.84, apple)}
      {at(824, 436, 16, 0.78, avocado({ line: soft, fill: back }))}
      {at(666, 494, -22, 0.7, leaf)}
      {[seed(210, 122, 13), seed(62, 172, 9), seed(150, 356, 13), seed(330, 62, 17), seed(700, 150, 30), seed(700, 150, 18), seed(840, 200, 10), seed(272, 220, 10)]}
      {[[120, 236, 40], [292, 448, 34], [612, 66, 34]].map(([x, y, angle]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${angle}) scale(0.34)`} fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"><path d={LEAF + "M6 22C2 8 0 4 0 0C0 -40 -4 -80 -8 -96"} /></g>
      ))}
      <path fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" d="M790 288V302M790 312V326M771 307H785M795 307H809" />
    </>
  );
}

const colors = (line: string, mid: string): PrintColors => ({
  card: "#f9f5ec", mid, swatch: mid, light: mix("#f9f5ec", mid, 0.5), back: mix("#ffffff", mid, 0.72), line, name: line, "card-ink": mix(line, "#000000", 0.45), "card-muted": line,
  frame: "#fbf8f0", band: mix(line, mid, 0.12), "band-ink": "#ffffff",
});

export const print: SectorDefinition["print"] = {
  ...bandCard, Art, label: "Diyetisyen & Beslenme Sektörü",
  colors: {
    yesil: colors("#3f5c35", "#9db877"), zeytin: colors("#55591f", "#bdbd6e"),
    kayisi: colors("#8a3f18", "#eaa877"), bogurtlen: colors("#6b2d50", "#cf98b6"),
  },
};
