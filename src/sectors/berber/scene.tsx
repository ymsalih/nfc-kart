import type { ColorOf } from "../types";

export const SCENE_WIDTH = 1200;
export const SCENE_HEIGHT = 300;
const COUNTER = 262;

type Point = [x: number, y: number];
const polygon = (points: Point[]) => `M${points.map(([x, y]) => `${x} ${Math.round(y * 10) / 10}`).join("L")}z`;
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const roundRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;

/** Çokgeni yatay bir çizgiyle keser. Paylaşım görselini üreten araç clipPath'i tanımaz. */
function cut(points: Point[], y: number, keep: "below" | "above"): Point[] {
  const isKept = ([, py]: Point) => (keep === "below" ? py >= y : py <= y);
  return points.flatMap((point, index) => {
    const next = points[(index + 1) % points.length]!;
    const crossing: Point = [point[0] + ((next[0] - point[0]) * (y - point[1])) / (next[1] - point[1]), y];
    return [...(isKept(point) ? [point] : []), ...(isKept(point) !== isKept(next) ? [crossing] : [])];
  });
}

const GLASS = { left: 566, right: 634, top: 64, bottom: 220 };
const stripe = (y: number): string => {
  const { left, right, top, bottom } = GLASS;
  const band: Point[] = [[left, y], [right, y - 46], [right, y - 24], [left, y - 2 + 24]];
  const visible = cut(cut(band, top, "below"), bottom, "above");
  return visible.length ? polygon(visible) : "";
};
const redStripes = [40, 124, 208, 292].map(stripe).join("");
const blueStripes = [82, 166, 250].map(stripe).join("");

const pole = [
  // Tepe topuzu, üst ve alt bilezik, ayak
  "M600 14a17 17 0 1 1 0 34a17 17 0 1 1 0-34z", roundRect(552, 44, 96, 20, 6), roundRect(552, 220, 96, 18, 6),
  "M562 238H638L654 262H546z",
].join("");

/** Üç ayna: ortadaki kemerli, yanlardakiler geniş ekranda görünür. */
const mirrors = [
  "M446 262V150a154 142 0 0 1 308 0V262z", roundRect(92, 36, 262, 190, 10), roundRect(846, 36, 262, 190, 10),
].join("");
/** Orta aynanın ampulleri, kemerin üst yarısında. */
const bulbs = Array.from({ length: 11 }, (_, i): Point => {
  const angle = Math.PI * (i / 10);
  return [Math.round(600 - Math.cos(angle) * 172), Math.round(150 - Math.sin(angle) * 158)];
}).filter(([, y]) => y > 8 && y < 95);

// Kavanoz: içinde tarak ve makas
const comb = `M446 92l26-6 25 104-26 6z${Array.from({ length: 13 }, (_, i) => {
  const x = 447.4 + i * 1.9;
  const y = 98 + i * 7.6;
  return `M${x.toFixed(1)} ${y.toFixed(1)}l-15 3.6l1 4.2l15-3.6z`;
}).join("")}`;
const jar = "M462 170h70v84a8 8 0 0 1-8 8h-54a8 8 0 0 1-8-8z";
const liquid = "M469 204h56v47a4 4 0 0 1-4 4h-48a4 4 0 0 1-4-4z";
const scissorBlades = "M503 128l9-2 2 74-7 3zM527 126l-9-1-10 74 6 4z";

// Açık ustura: sap tezgâha dayalı, ağzı yukarıda
const razorHandle = "M690 250c44 10 92 10 134-8c9-4 13-13 8-18c-4-5-12-2-20 2c-36 16-76 18-118 8c-11-2-16 13-4 16z";
const razorBlade = "M694 236L668 116c-2-9 4-15 12-17l22-5c7-1 11 2 12 9l19 88c-13 5-22 16-24 30z";

const bottle = (x: number, w: number, h: number) =>
  `${roundRect(x, COUNTER - h, w, h + 6, 7)}${rect(x + w / 2 - 7, COUNTER - h - 16, 14, 18)}${rect(x + w / 2 - 11, COUNTER - h - 26, 22, 12)}`;
const bottles = [bottle(896, 44, 82), bottle(950, 36, 112), bottle(996, 52, 64)].join("");
const bottleLabels = [rect(896, 206, 44, 28), rect(950, 180, 36, 40), rect(996, 218, 52, 20)].join("");
// Tıraş fırçası ve tası
const brush = "M1082 262v-26a14 14 0 0 1 28 0v26zM1078 214c0-26 8-42 18-42s18 16 18 42z";

// Berber koltuğu, yandan
const chair = [
  // Baş desteği, sırt, oturak
  roundRect(120, 78, 40, 26, 9), rect(136, 100, 8, 14), "M118 116c-1-7 4-12 11-12h22c6 0 10 3 11 10l14 74h-46z",
  roundRect(126, 184, 118, 24, 10),
  // Kolçak, ayaklık
  roundRect(166, 148, 74, 12, 6), rect(222, 156, 9, 32), "M236 200l28 44h26v10h-34l-32-46z",
  // Ayak
  rect(172, 206, 26, 38), "M140 262c2-14 14-20 45-20s43 6 45 20z",
].join("");
const towels = [roundRect(300, 240, 76, 20, 8), roundRect(306, 220, 66, 19, 8), roundRect(302, 201, 70, 18, 8)].join("");

/**
 * Berber tezgâhı: aynalar, ortada direk, kavanozda tarak ve makas, yanında açık ustura.
 * Telefonda ortadaki 540 birim görünür, koltuk ve şişeler geniş ekranda açılır.
 */
export function counter(color: ColorOf) {
  const cream = color("ink");
  const dark = color("bg");
  const accent = color("accent");
  return [
    <path key="mirrors" fill={color("scene")} d={mirrors} />,
    <path key="shine" stroke={dark} strokeWidth="5" fill="none" d="M128 104l52-46M128 134l86-76M882 104l52-46M882 134l86-76" />,
    ...bulbs.map(([x, y]) => <circle key={`b${x}`} cx={x} cy={y} r="7" fill={accent} />),
    <path key="chair" fill={cream} d={chair} />,
    <path key="towels" fill={accent} d={towels} />,
    <path key="glass" fill={cream} d={rect(GLASS.left, GLASS.top, GLASS.right - GLASS.left, GLASS.bottom - GLASS.top) + pole} />,
    <path key="red" fill={color("pole-red")} d={redStripes} />,
    <path key="blue" fill={color("pole-blue")} d={blueStripes} />,
    <path key="rings" stroke={dark} strokeWidth="3" d="M552 64h96M552 220h96" />,
    <path key="comb" fill={cream} d={comb} />,
    <path key="blades" fill={cream} d={scissorBlades} />,
    <circle key="ring1" cx="499" cy="112" r="13" fill="none" stroke={cream} strokeWidth="7" />,
    <circle key="ring2" cx="531" cy="110" r="13" fill="none" stroke={cream} strokeWidth="7" />,
    <path key="jar" fill={dark} fillOpacity="0.55" stroke={cream} strokeWidth="5" d={jar} />,
    <path key="liquid" fill={accent} fillOpacity="0.85" d={liquid} />,
    <path key="blade" fill={cream} d={razorBlade} />,
    <path key="edge" stroke={dark} strokeWidth="3" fill="none" d="M691 108l25 116" />,
    <path key="handle" fill={accent} d={razorHandle} />,
    <circle key="pin" cx="702" cy="241" r="4" fill={dark} />,
    <path key="bottles" fill={cream} d={bottles + brush} />,
    <path key="labels" fill={accent} d={bottleLabels} />,
    <path key="counter" fill={cream} d={rect(0, COUNTER, SCENE_WIDTH, 14)} />,
    <path key="front" fill={color("scene")} d={rect(0, COUNTER + 14, SCENE_WIDTH, SCENE_HEIGHT - COUNTER - 14)} />,
  ];
}
