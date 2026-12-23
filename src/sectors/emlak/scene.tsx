import type { ColorOf } from "../types";

export const SCENE_WIDTH = 1200;
export const SCENE_HEIGHT = 260;
const GROUND = SCENE_HEIGHT;

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;

/** Arka sıradaki apartman: [x, genişlik, yükseklik, pencere sütunu, katı, ışığı yanan pencereler]. */
type Apartment = [x: number, w: number, h: number, cols: number, floors: number, lit: number[]];

const APARTMENTS: Apartment[] = [
  [-10, 92, 128, 3, 4, [4]],
  [92, 104, 186, 4, 6, [2, 9, 15]],
  [206, 78, 142, 3, 4, [7]],
  [294, 112, 206, 4, 7, [5, 12, 18, 23]],
  [416, 86, 160, 3, 5, [1, 10]],
  [512, 74, 118, 2, 3, []],
  [626, 100, 226, 4, 8, [3, 6, 13, 20]],
  [736, 82, 172, 3, 5, [2, 7]],
  [828, 118, 200, 4, 7, [0, 9, 14]],
  [956, 80, 138, 3, 4, [5]],
  [1046, 96, 190, 3, 6, [4, 11]],
  [1152, 70, 132, 2, 4, [3]],
];

function windows([x, w, h, cols, floors]: Apartment): string[] {
  const top = GROUND - h;
  const width = 11;
  const gapX = (w - cols * width) / (cols + 1);
  return Array.from({ length: cols * floors }, (_, i) => {
    const col = i % cols;
    const floor = Math.floor(i / cols);
    return rect(Math.round(x + gapX + col * (width + gapX)), top + 16 + floor * 25, width, 14);
  });
}

const roofline = APARTMENTS.map(([x, w, h]) => rect(x, GROUND - h, w, h)).join("");
const darkWindows = APARTMENTS.flatMap((a) => windows(a).filter((_, i) => !a[5].includes(i))).join("");
const litWindows = APARTMENTS.flatMap((a) => windows(a).filter((_, i) => a[5].includes(i))).join("");

// Çatı katları, bacalar, su depoları ve antenler: düz kutu görüntüsünü kırar.
const roofDetails = [
  rect(118, 60, 34, 14), rect(322, 42, 30, 12), rect(372, 46, 12, 8), rect(440, 90, 26, 10),
  rect(652, 22, 40, 12), rect(756, 78, 18, 10), rect(852, 46, 26, 14), rect(908, 52, 14, 8),
  rect(1070, 58, 32, 12), rect(228, 108, 14, 10),
].join("");
const antennas = "M168 74V48M160 54h16M160 60h16M708 34V8M700 14h16M700 20h16M926 60V38M919 44h14M480 100V80M474 86h12";

// Ön sıra sayfa zemininin renginde: evler sayfanın kendisinden yükselir gibi görünür.
const frontHouses = [
  // Sol: ikiz çatılı ev
  "M20 260V196L78 150L136 196V260z", "M128 260V204L176 166L224 204V260z",
  // Orta sol: alçak ev, geniş saçak
  "M322 260V206H312L394 158L476 206H466V260z",
  // Ortadaki büyük ev ve bacası
  "M512 260V176H496L600 100L704 176H688V260z", rect(646, 104, 20, 44),
  // Orta sağ: vitrini olan ofis
  rect(738, 186, 142, 74), rect(730, 180, 158, 10),
  // Sağ: ev ve garajı
  "M952 260V200L1016 152L1080 200V260z", rect(1080, 214, 96, 46),
  // Zemin
  rect(0, 252, SCENE_WIDTH, 8),
].join("");

const trees = [
  [270, 206, 24], [252, 222, 17], [488, 222, 15], [714, 226, 13], [916, 208, 23], [936, 226, 15], [1186, 218, 18],
] as const;

const frontWindows = [
  rect(62, 200, 14, 20), rect(80, 200, 14, 20), rect(168, 212, 16, 18),
  rect(344, 212, 26, 20), rect(418, 212, 26, 20),
  rect(534, 194, 34, 34), rect(632, 194, 34, 34),
  rect(750, 212, 78, 36), rect(840, 208, 26, 52),
  rect(972, 206, 22, 22), rect(1036, 206, 22, 22), rect(1094, 226, 68, 34),
].join("");
/** Pencere kayıtları ve garaj kapısı çizgileri. */
const frontMullions =
  "M551 194v34M534 211h34M649 194v34M632 211h34M357 212v20M431 212v20M983 206v22M1047 206v22M789 212v36M1094 234h68M1094 243h68";
const warmDetails = [
  // Kapılar
  "M584 260V216a16 16 0 0 1 32 0V260z", rect(386, 222, 18, 38), rect(100, 226, 16, 34), rect(1007, 226, 18, 34),
  // Çatı penceresi
  "M600 136a13 13 0 1 1 0 26a13 13 0 1 1 0-26z",
  // Ofisin tentesi
  "M744 190h130v10a10.8 10.8 0 0 1-21.7 0a10.8 10.8 0 0 1-21.6 0a10.8 10.8 0 0 1-21.7 0a10.8 10.8 0 0 1-21.6 0a10.8 10.8 0 0 1-21.7 0a10.8 10.8 0 0 1-21.7 0z",
].join("");

/**
 * Mahalle silueti. Yalnızca düz SVG öğeleri kullanır: paylaşım görselini üreten araç
 * da aynı çizimi kullanır ve bileşen, desen ya da CSS değişkeni desteklemez.
 */
export function neighbourhood(color: ColorOf) {
  const front = color("bg");
  const dark = color("hero");
  const brass = color("brass");
  return [
    <path key="roofs" fill={color("hero-soft")} d={roofline + roofDetails} />,
    <path key="antennas" stroke={color("hero-soft")} strokeWidth="2.5" fill="none" d={antennas} />,
    <path key="windows" fill={dark} d={darkWindows} />,
    <path key="lit" fill={brass} d={litWindows} />,
    <path key="front" fill={front} d={frontHouses} />,
    ...trees.map(([x, y, r]) => <circle key={`t${x}`} cx={x} cy={y} r={r} fill={front} />),
    <path key="trunks" stroke={front} strokeWidth="5" d={trees.map(([x, y]) => `M${x} ${y}V${GROUND}`).join("")} />,
    <path key="panes" fill={dark} d={frontWindows} />,
    <path key="mullions" stroke={front} strokeWidth="3" d={frontMullions} />,
    <path key="warm" fill={brass} d={warmDetails} />,
  ];
}
