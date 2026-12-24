import { mix } from "../palette";
import { plateCard } from "../print/style";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

const LEAF = "M0 0C-15 -13 -15 -38 0 -56C15 -38 15 -13 0 0M0 0V-42";
/** Dal: dipten uca yapraklar [yükseklik, açı, büyüklük]. */
const LEAVES = [[-36, -52, 0.82], [-52, 48, 0.86], [-84, -48, 0.96], [-102, 44, 0.96], [-132, -42, 0.96], [-150, 38, 0.9], [-178, -32, 0.82], [-196, 4, 0.9]] as const;
const bend = (y: number) => (y / 200) ** 2 * 22;

function branch(color: string) {
  return (
    <g fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 0C2 -70 8 -140 22 -200" />
      {LEAVES.map(([y, angle, size]) => <path key={y} transform={`translate(${bend(y)} ${y}) rotate(${angle}) scale(${size})`} d={LEAF} />)}
    </g>
  );
}

const sparkle = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r * 0.86} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r * 0.86} ${y}Q${x} ${y} ${x} ${y - r}Z`;

/** Topuz saçlı kadın profili, tek çizgi kalınlığıyla. */
const FACE =
  // yüz: alın, burun, dudak, çene, boyun
  "M497 104C508 116 513 130 511 146C513 154 520 164 526 173C528 177 525 180 518 181C516 184 517 187 521 190C524 193 521 196 515 197C519 200 519 205 514 207C512 211 514 215 512 220C508 229 494 231 482 229C474 233 469 240 470 250C471 262 477 268 484 274" +
  // kaş ve kapalı göz
  "M487 146C493 141 500 140 506 143M486 158C492 164 500 164 507 159M491 162L488 167M498 164L497 169" +
  // yüzü çevreleyen saç
  "M497 104C484 124 466 132 450 146C434 160 430 182 436 206M497 104C478 92 452 92 432 106C412 120 402 142 404 168C405 186 412 200 422 214M484 98C456 100 430 118 420 146C414 164 418 186 428 204" +
  "M470 95C452 88 430 90 414 102C396 116 388 138 392 160M446 150C444 176 440 192 428 204M440 170C446 190 442 206 430 218" +
  // topuz
  "M392 160C372 154 356 168 358 188C360 208 382 216 398 206C410 198 408 180 396 176C384 172 374 182 378 192M364 172C352 184 352 204 366 214C380 222 400 218 410 206" +
  // ense
  "M412 212C420 226 420 242 408 252C400 258 396 262 394 270" +
  // saçtaki yapraklar
  "M392 160C376 150 366 138 364 122C380 126 392 140 392 160M396 142C384 130 380 116 384 102C396 110 402 126 396 142";

/** İşletme sahibinin 3 numaralı kart tasarımı: yapraklar, ışıltılar ve profil çizimi. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [card, metal, blush] = [color("card"), color("metal"), color("blush")];
  const at = (x: number, y: number, rotate: number, scale: number, flip = 1) => (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale * flip} ${scale})`}>{branch(metal)}</g>
  );
  return (
    <>
      <defs>
        <linearGradient id="zemin" x1="0" y1="0" x2="1" y2="1">
          {(side === "front" ? [card, mix(card, "#ffffff", 0.35), card] : [blush, card, blush, card]).map((stop, i, all) => <stop key={i} offset={i / (all.length - 1)} stopColor={stop} />)}
        </linearGradient>
        <linearGradient id="altin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e6c98a" /><stop offset="0.5" stopColor="#c79a4c" /><stop offset="1" stopColor="#e6c98a" /></linearGradient>
      </defs>
      <rect width="916" height="600" fill="url(#zemin)" />
      {side === "front" && (
        <path fill={blush} fillOpacity="0.75" d="M0 0H282C286 62 240 112 172 128C118 142 60 134 0 176ZM660 0H916V126C868 150 800 146 742 122C690 100 656 54 660 0ZM0 446C54 404 146 410 200 450C246 484 268 540 262 600H0ZM916 268C872 268 852 300 866 344C880 386 884 420 846 446C790 484 690 470 640 520C614 546 606 576 608 600H916Z" />
      )}
      <rect x="60" y="60" width="796" height="480" fill="none" stroke={metal} strokeWidth="3" />
      {side === "front" ? (
        <>
          {at(80, 268, 20, 0.92)}
          {at(186, 520, -30, 1.02)}
          {at(744, 72, 158, 1.02, -1)}
          {at(846, 356, -142, 0.96)}
          <path fill={metal} fillOpacity="0.8" d={sparkle(168, 262, 30) + sparkle(742, 344, 20) + sparkle(556, 224, 18) + sparkle(576, 172, 14)} />
          <path fill="none" stroke={metal} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d={FACE} />
        </>
      ) : (
        <>
          {at(192, 520, -30, 1.02)}
          {at(740, 72, 158, 1.02, -1)}
          <path fill={metal} fillOpacity="0.8" d={sparkle(206, 372, 18) + sparkle(236, 426, 18) + sparkle(694, 176, 28) + sparkle(668, 118, 16)} />
          <path fill="none" stroke="url(#altin)" strokeWidth="3.4" d="M0 208L226 0M0 172C70 116 150 62 206 0M0 226C80 128 170 60 262 0M690 600C770 520 850 440 916 398M716 600L916 384M668 600C776 540 860 470 916 414" />
        </>
      )}
    </>
  );
}

const colors = (card: string, metal: string, ink: string): PrintColors => ({
  card, metal, blush: mix(card, metal, 0.2), name: mix(metal, ink, 0.12), "card-ink": ink, "card-muted": mix(ink, metal, 0.12), plate: metal,
});

export const print: SectorDefinition["print"] = {
  ...plateCard, Art, label: "Güzellik Sektörü",
  colors: {
    murdum: colors("#f8e1de", "#b9736c", "#4a2023"), adacayi: colors("#e6eee1", "#6f8f68", "#25382a"),
    seftali: colors("#fce5d9", "#c47a55", "#4f2516"), kum: colors("#f3ead7", "#a8843f", "#40300f"),
  },
};
