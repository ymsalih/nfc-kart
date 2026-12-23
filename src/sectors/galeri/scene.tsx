import type { ColorOf } from "../types";

export const SCENE_WIDTH = 1200;
export const SCENE_HEIGHT = 300;

/** Kaputlu, bagajlı sıradan bir otomobil. Bilerek hiçbir gerçek modele benzemez. */
const body = "M322 236l-7-18c-3-12-2-28 4-38c5-8 14-11 26-13l52-7c26-24 58-46 88-51c40-5 84-5 118 1c30 6 58 28 82 52c38 3 74 9 88 21c9 8 12 22 11 36l-3 17H736A48 48 0 1 0 642 236H436A48 48 0 1 0 342 236z";
const glass = "M414 160c22-19 46-35 70-39c14-2 30-3 46-3v42zM546 118c18 0 36 1 50 4c22 5 44 21 62 38H546z";
const wheels = [389, 689];

const HORIZON = 98;
const FOREGROUND = 250;
/** Arabanın arkasından ufka kıvrılan yol. depth: 0 ufuk, 1 öndeki yol. */
const roadAt = (depth: number) => ({
  y: HORIZON + depth * (FOREGROUND - HORIZON),
  center: 838 + 250 * depth ** 2 - 62 * Math.sin(depth * 5.2) * (1 - depth) * (0.35 + depth),
  half: 1.5 + 150 * depth ** 1.55,
});
const across = (depth: number, side: number) => {
  const { y, center, half } = roadAt(depth);
  return `${Math.round(center + side * half)} ${Math.round(y)}`;
};
const steps = Array.from({ length: 21 }, (_, index) => (index / 20) ** 1.4);
const farRoad = `M${steps.map((depth) => across(depth, -1)).join("L")}L${steps.toReversed().map((depth) => across(depth, 1)).join("L")}z`;
/** Uzaklaştıkça kısalan ve incelen şerit çizgileri. */
const farLane = [[0.05, 0.08], [0.12, 0.17], [0.23, 0.3], [0.38, 0.48], [0.6, 0.74]]
  .map(([from, to]) => `M${across(from!, -0.04)}L${across(to!, -0.04)}L${across(to!, 0.04)}L${across(from!, 0.04)}z`).join("");

/**
 * Yol kenarında duran otomobil. Telefonda ortadaki 600 birim, yani arabanın tamamı ve yolun ufka
 * vardığı yer görünür; tepeler ve kenar dikmeleri geniş ekranda açılır.
 */
export function roadside(color: ColorOf) {
  return [
    <path key="hills" fill={color("hill")} d="M0 98V74C130 34 250 40 390 78C520 104 560 52 690 60C790 66 820 92 900 90C1010 88 1070 48 1200 62V98z" />,
    <path key="field" fill={color("field-ground")} d="M0 98h1200v160H0z" />,
    <path key="far" fill={color("road")} d={farRoad} />,
    <path key="far-lane" fill={color("lane")} stroke={color("lane")} strokeWidth="1.5" d={farLane} />,
    <path key="road" fill={color("road")} d="M0 246h1200v54H0z" />,
    <path key="edge" fill={color("lane")} d="M0 250h930v4H0z" />,
    <path key="lane" stroke={color("lane")} strokeWidth="6" strokeDasharray="70 50" d="M-20 288h1240" />,
    <path key="posts" fill={color("ink")} d="M60 190h9v58h-9zM180 190h9v58h-9zM1120 160h8v52h-8zM1030 150h7v44h-7z" />,
    <path key="reflectors" fill={color("accent")} d="M60 198h9v13h-9zM180 198h9v13h-9zM1120 167h8v11h-8zM1030 156h7v10h-7z" />,
    <path key="shadow" fill={color("tyre")} d="M330 262h424l-16 8H346z" />,
    <path key="under" fill={color("tyre")} d="M342 178h97v66h200v-66h97v66H342z" />,
    <path key="body" fill={color("accent")} d={body} />,
    <path key="glass" fill={color("glass")} d={glass} />,
    <path key="seams" fill="none" stroke={color("tyre")} strokeWidth="3" d="M538 160v72M414 160c-6 22-4 40 10 50M658 160c6 26 2 48-14 58M322 206h26M748 210h-26" />,
    <path key="handles" stroke={color("tyre")} strokeWidth="5" strokeLinecap="round" d="M500 176h22M622 176h22" />,
    <path key="lights" fill={color("lane")} d="M744 184c16 1 28 4 34 11l2 9c-18 0-32-6-36-20zM317 184l16-2v16l-18 2z" />,
    ...wheels.flatMap((x) => [
      <circle key={`t${x}`} cx={x} cy="228" r="38" fill={color("tyre")} />,
      <circle key={`r${x}`} cx={x} cy="228" r="23" fill={color("lane")} />,
      <path key={`s${x}`} stroke={color("tyre")} strokeWidth="5" d={`M${x} 206v44M${x - 21} 221l42 14M${x - 13} 246l26-36M${x + 13} 246l-26-36M${x + 21} 221l-42 14`} />,
      <circle key={`h${x}`} cx={x} cy="228" r="6" fill={color("lane")} />,
    ]),
  ];
}
