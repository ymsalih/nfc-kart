import type { ColorOf } from "../types";

export const SCENE_WIDTH = 1200;
export const SCENE_HEIGHT = 300;

/** Raf katlarının üst yüzü. Sonuncusu yer. */
const LEVELS = [92, 190, 288] as const;
const [TOP, MIDDLE, FLOOR] = LEVELS;

/** Koliler: sol kenar, genişlik, yükseklik, üstünde durduğu yer. Üst üste dizilenlerin tabanı alttakinin üstüdür. */
type Box = readonly [x: number, width: number, height: number, base: number];
const light: Box[] = [
  [28, 92, 62, TOP], [216, 74, 48, TOP], [334, 104, 66, TOP], [528, 62, 40, TOP], [700, 96, 58, TOP], [906, 70, 52, TOP], [1060, 104, 62, TOP],
  [36, 70, 50, MIDDLE], [196, 94, 70, MIDDLE], [404, 84, 56, MIDDLE], [618, 104, 72, MIDDLE], [812, 58, 44, MIDDLE], [986, 90, 66, MIDDLE],
  [24, 110, 74, FLOOR], [330, 96, 60, FLOOR], [524, 72, 78, FLOOR], [716, 88, 42, FLOOR], [716, 70, 34, FLOOR - 42], [906, 104, 70, FLOOR], [1108, 66, 52, FLOOR],
];
const tinted: Box[] = [
  [126, 84, 46, TOP], [444, 78, 54, TOP], [618, 76, 66, TOP], [802, 68, 44, TOP], [982, 72, 40, TOP],
  [112, 78, 72, MIDDLE], [334, 64, 42, MIDDLE], [494, 96, 66, MIDDLE], [728, 78, 54, MIDDLE], [906, 74, 72, MIDDLE], [1082, 86, 48, MIDDLE],
  [140, 72, 56, FLOOR], [218, 74, 76, FLOOR], [432, 86, 44, FLOOR], [440, 66, 30, FLOOR - 44], [618, 92, 70, FLOOR], [810, 60, 64, FLOOR], [1016, 86, 38, FLOOR], [1022, 62, 34, FLOOR - 38],
];

const outline = (boxes: Box[]) => boxes.map(([x, w, h, base]) => `M${x} ${base - h}h${w}v${h}h${-w}z`).join("");
/** Kapağı kapatan bant: üstten aşağı kısa bir şerit. */
const tape = (boxes: Box[]) => boxes.map(([x, w, h, base]) => `M${x + w / 2 - 6} ${base - h}h12v${Math.round(h * 0.42)}h-12z`).join("");
/** Sağ alt köşedeki etiketin satırları. */
const label = (boxes: Box[]) => boxes.filter(([, w, h]) => w > 70 && h > 45)
  .map(([x, w, , base]) => `M${x + w - 28} ${base - 15}h20M${x + w - 28} ${base - 9}h13`).join("");

const all = [...light, ...tinted];
const posts = [12, 306, 600, 882, 1176].map((x) => `M${x - 6} 14h12v286h-12z`).join("");
const beams = [TOP, MIDDLE].map((y) => `M6 ${y}h1176v11H6z`).join("");

/** Üç katlı depo rafı. Telefonda ortadaki iki göz bütünüyle görünür. */
export function shelves(color: ColorOf) {
  return [
    <path key="light" fill={color("box")} d={outline(light)} />,
    <path key="tinted" fill={color("box-alt")} d={outline(tinted)} />,
    <path key="tape" fill={color("accent")} d={tape(all)} />,
    <path key="edges" fill="none" stroke={color("rack")} strokeWidth="3" d={outline(all)} />,
    <path key="labels" stroke={color("rack")} strokeWidth="2.5" d={label(all)} />,
    <path key="rack" fill={color("rack")} d={`${posts}${beams}M0 ${FLOOR}h1200v12H0z`} />,
  ];
}
