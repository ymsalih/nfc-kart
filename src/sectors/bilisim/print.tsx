import type { ColorOf, PrintSide } from "../types";

type Trace = [line: string, x: number, y: number];

// Alan 916 × 600, kesim çizgisi kenarlardan 30 içeride. Yazılar kesimden en az 30 daha içeride durur.
const FRONT: Trace[] = [
  // sağ üstteki çipten
  ["M732 130H640L606 96H540", 540, 96], ["M732 160H650L622 188H590", 590, 188], ["M732 100H676L640 64H596", 596, 64],
  ["M760 72V0", 760, 34], ["M790 72V0", 790, 50], ["M820 72V0", 820, 34],
  ["M848 100H916", 890, 100], ["M848 130H916", 902, 130], ["M848 160H916", 890, 160],
  ["M760 188V232L736 256V300", 736, 300], ["M790 188V270", 790, 270], ["M820 188V236L846 262V322", 846, 322],
  // sol alttaki çipten
  ["M116 416V366L90 340V286", 90, 286], ["M146 416V330", 146, 330], ["M176 416V372L204 344V300", 204, 300],
  ["M100 440H0", 60, 440], ["M100 470H0", 44, 470], ["M100 500H0", 60, 500],
  ["M192 440H246L272 466H318", 318, 466], ["M192 470H226L262 506H352", 352, 506], ["M192 500H214L246 532H300", 300, 532],
  ["M116 524V600", 116, 566], ["M146 524V600", 146, 550], ["M176 524V600", 176, 566],
];

/** Kod satırları: sol boşluk, sonra parçaların uzunlukları. */
const CODE: [indent: number, ...parts: number[]][] = [[0, 46, 26], [18, 70], [18, 30, 54, 20], [36, 62, 34], [36, 24, 48], [18, 56], [0, 34, 20]];

/** Arka yüzün sol yarısı. Sağ yarısı aynadaki halidir. */
export const BACK: Trace[] = [
  ["M0 70H120L176 126H270", 270, 126], ["M0 110H96L150 164H236", 236, 164], ["M0 150H70L124 204H292", 292, 204],
  ["M0 190H52L104 242H210", 210, 242], ["M0 270H300", 300, 270], ["M0 310H172L190 328H262", 262, 328],
  ["M0 390H112L148 354H296", 296, 354], ["M0 430H146L186 390H244", 244, 390],
  ["M0 470H190L232 428H286", 286, 428],
  ["M150 0V52L196 98H300", 300, 98], ["M210 0V36L244 70H330", 330, 70], ["M280 0V26L296 42H372", 372, 42],
];

export function traces(list: Trace[], color: ColorOf) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path stroke={color("trace")} strokeWidth="2.6" d={list.map(([line]) => line).join("")} />
      {list.map(([, x, y], index) => (
        <circle key={index} cx={x} cy={y} r="5" strokeWidth="2.6" fill={color("card")} stroke={color(index % 2 ? "neon-2" : "neon")} />
      ))}
    </g>
  );
}

function chip(x: number, y: number, color: ColorOf) {
  return (
    <g fill="none" strokeWidth="4">
      <rect x={x} y={y} width="116" height="116" rx="12" fill={color("card")} stroke={color("neon-2")} />
      <rect x={x + 26} y={y + 26} width="64" height="64" rx="5" fill={color("neon-2")} fillOpacity="0.28" stroke={color("neon")} />
    </g>
  );
}

function code(x: number, y: number, color: ColorOf) {
  return CODE.map(([indent, ...parts], row) => {
    let left = x + indent;
    return parts.map((width, index) => {
      const start = left;
      left += width + 9;
      return <rect key={`${row}-${index}`} x={start} y={y + row * 17} width={width} height="5" rx="2.5" fill={color((row + index) % 3 ? "neon-2" : "neon")} fillOpacity="0.75" />;
    });
  });
}

/** Köşeden köşeye açılan zemin ve kod işaretinin iki renkli geçişi. */
function ground(color: ColorOf) {
  return (
    <>
      <defs>
        <linearGradient id="zemin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.25" stopColor={color("card")} /><stop offset="1" stopColor={color("glow")} />
        </linearGradient>
        <linearGradient id="isaret" gradientUnits="userSpaceOnUse" x1="372" y1="0" x2="544" y2="0">
          <stop offset="0" stopColor={color("neon")} /><stop offset="1" stopColor={color("neon-2")} />
        </linearGradient>
      </defs>
      <rect width="916" height="600" fill="url(#zemin)" />
    </>
  );
}

/** İşletme sahibinin 12 numaralı kart tasarımı: devre yolları, çipler, kod satırları ve kod işareti. */
export function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  if (side === "back") {
    return (
      <>
        {ground(color)}
        {traces(BACK, color)}
        <g transform="matrix(-1 0 0 1 916 0)">{traces(BACK, color)}</g>
      </>
    );
  }
  return (
    <>
      {ground(color)}
      {traces(FRONT, color)}
      {chip(732, 72, color)}
      {chip(88, 412, color)}
      {code(72, 76, color)}
      {code(716, 420, color)}
      <path fill="none" stroke="url(#isaret)" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" d="M412 132L372 168L412 204M504 132L544 168L504 204M478 118L438 218" />
    </>
  );
}
