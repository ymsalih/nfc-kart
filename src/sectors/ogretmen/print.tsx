import type { ReactNode } from "react";
import { mix } from "../palette";
import { ground } from "../print/shapes";
import { bandCard } from "../print/style";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

/** Açık kitap, ortası (0, 0), 172 × 124. */
export const BOOK = "M0 -42C-18 -58 -46 -62 -70 -58V42C-46 38 -18 42 0 56C18 42 46 38 70 42V-58C46 -62 18 -58 0 -42V56M-70 -46H-84V54H-14C-8 54 -6 60 0 60C6 60 8 54 14 54H84V-46H70";
export const BOOK_LINES = [-38, -22, -6, 10, 26].map((y) => `M-56 ${y}C-42 ${y - 2} -26 ${y + 2} -14 ${y + 10}M56 ${y}C42 ${y - 2} 26 ${y + 2} 14 ${y + 10}`).join("");

/** Tebeşirle yazılmış formüller. SVG'de yazı kullanılamadığı için harfler de çizgidir. */
const x = (l: number, t: number, s = 1) => `M${l} ${t}C${l + 6 * s} ${t + 4 * s} ${l + 10 * s} ${t + 14 * s} ${l + 16 * s} ${t + 18 * s}M${l + 16 * s} ${t}C${l + 10 * s} ${t + 4 * s} ${l + 6 * s} ${t + 14 * s} ${l - 1} ${t + 18 * s}`;
const two = (l: number, t: number) => `M${l} ${t + 3}C${l + 3} ${t - 4} ${l + 10} ${t - 1} ${l + 7} ${t + 5}L${l} ${t + 12}H${l + 10}`;
const plus = (l: number, t: number) => `M${l} ${t}H${l + 14}M${l + 7} ${t - 7}V${t + 7}`;
const equals = (l: number, t: number) => `M${l} ${t}H${l + 20}M${l} ${t + 9}H${l + 20}`;
const a = (l: number, t: number) => `M${l + 14} ${t + 3}C${l + 6} ${t - 4} ${l - 2} ${t + 6} ${l + 1} ${t + 14}C${l + 5} ${t + 20} ${l + 13} ${t + 12} ${l + 14} ${t + 3}C${l + 13} ${t + 10} ${l + 14} ${t + 17} ${l + 20} ${t + 17}`;
/** Tahtanın sağındaki eşitlik. */
const EQUATION = x(772, 272) + equals(796, 278) + a(824, 272);
export const FORMULAS =
  // karekök
  "M84 156L94 150L108 190L122 106H138M168 144L176 140L186 166L198 90H306M196 128H296" + equals(140, 146) + x(212, 100) + plus(238, 110) + x(262, 100) + two(284, 94) + x(232, 138) + two(254, 132) +
  // kesir
  a(82, 262) + equals(110, 268) + "M140 272H212" + x(148, 244) + plus(172, 254) + a(192, 244) + x(162, 282) + two(184, 276) +
  // eğri
  "M102 486V350M94 364L102 348L110 364M84 470H226M212 462L228 470L212 478M108 362C122 420 156 456 206 466M102 452H116V470" +
  // şekil
  "M156 520C160 504 168 500 182 504C196 498 214 498 220 520M170 506L176 518L188 504L198 518L206 502";

export const pencil = (
  <>
    <path d="M-12 -78H12V54L0 82L-12 54ZM-12 54C-8 48 -4 48 0 54C4 48 8 48 12 54M-12 -58H12M-4 -58V50M4 -58V50M-4 73H4" />
    <path d="M-12 -78C-12 -92 12 -92 12 -78" />
  </>
);
export const bulb = (
  <>
    <path d="M-16 40C-16 20 -42 10 -42 -20C-42 -46 -22 -62 0 -62C22 -62 42 -46 42 -20C42 10 16 20 16 40ZM-16 50H16M-14 60H14M-8 69H8M-8 40V8M8 40V8M-8 8C-22 6 -20 -12 -10 -6C-4 -2 -6 8 0 8C6 8 4 -2 10 -6C20 -12 22 6 8 8" />
    <path d="M0 -78V-94M-44 -62L-55 -74M44 -62L55 -74M-60 -20H-76M60 -20H76M-54 14L-68 22M54 14L68 22" />
  </>
);
const openBook = <><path d={BOOK} /><path strokeWidth="3" d={BOOK_LINES} /></>;
const closedBook = <path d="M-40 -52H34C38 -52 40 -50 40 -46V42H-34C-46 42 -46 58 -34 58H40V42M-40 -52C-44 -52 -46 -48 -46 -44V48M-28 -52V42M-10 -34H24V-10H-10Z" />;
const cap = <path d="M0 -40L82 -10L0 22L-82 -10ZM-46 6V38C-20 58 20 58 46 38V6M82 -10V34M76 34H88L92 56H72Z" />;
const tiles = <path d="M-38 -38H38V38H-38ZM0 -38V38M-38 0H38M-26 -26L-12 -12M-12 -26L-26 -12M12 -19H26M19 -26V-12M-26 19H-12M12 14H26M12 24H26" />;
const scissors = <path d="M-16 -56L10 22M16 -56L-10 22M-14 22C-28 24 -30 48 -18 50C-4 50 -2 30 -10 22M14 22C28 24 30 48 18 50C4 50 2 30 10 22" />;
const glasses = <path d="M-44 8A18 18 0 1 0 -8 8A18 18 0 1 0 -44 8M8 8A18 18 0 1 0 44 8A18 18 0 1 0 8 8M-8 4C-4 -2 4 -2 8 4M-42 0L-30 -34C-28 -40 -22 -40 -20 -34M42 0L52 -34C54 -40 60 -40 62 -34" />;
const molecule = <path d="M0 -40L35 -20V20L0 40L-35 20V-20ZM0 -29L25 -14M25 14L0 29M-25 14V-14M35 -20L64 -38M35 20L64 38M-35 20L-68 38L-100 20M-68 38V72M0 -40V-66M72 -43A8 8 0 1 0 72 -44M72 43A8 8 0 1 0 72 42M-6 -74A7 7 0 1 0 6 -74A7 7 0 1 0 -6 -74" />;

/** İşletme sahibinin 10 numaralı kart tasarımı: ön yüzde yazı tahtası, arka yüzde ders çizimleri. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const [chalk, gold, wood] = [color("chalk"), color("name"), "#b07a43"];
  const draw = (cx: number, cy: number, rotate: number, scale: number, shape: ReactNode, width = 4) => (
    <g key={`${cx}-${cy}`} transform={`translate(${cx} ${cy}) rotate(${rotate}) scale(${scale})`} fill="none" stroke={gold} strokeWidth={width / scale} strokeLinecap="round" strokeLinejoin="round">{shape}</g>
  );
  if (side === "front") {
    return (
      <>
        {ground(color("board-glow"), color("board"))}
        <path fill="none" stroke={chalk} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" d={FORMULAS + EQUATION} />
        <defs>
          <linearGradient id="tahta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(wood, "#ffffff", 0.18)} /><stop offset="1" stopColor={mix(wood, "#000000", 0.14)} /></linearGradient>
        </defs>
        <path fill="url(#tahta)" fillRule="evenodd" d="M0 0H916V600H0ZM56 56V544H860V56Z" />
        <path fill="none" stroke={mix(wood, "#000000", 0.45)} strokeWidth="2.6" d="M0 0L56 56H860L916 0M0 600L56 544H860L916 600M56 56V544M860 56V544" />
        <path fill="none" stroke="#000000" strokeOpacity="0.28" strokeWidth="6" d="M59 544V59H860" />
        {draw(458, 170, 0, 0.96, openBook)}
        {draw(756, 170, 0, 0.94, bulb)}
        {draw(774, 440, 42, 0.86, pencil)}
        <path stroke={gold} strokeWidth="6" strokeLinecap="round" d="M660 494H714" />
        <rect x="648" y="528" width="78" height="15" rx="3" fill="#f4f2ec" />
        <path stroke="#c9c5ba" strokeWidth="3" d="M650 541H724" />
      </>
    );
  }
  return (
    <>
      {ground(color("glow"), color("card"))}
      {draw(116, 114, -12, 0.78, openBook, 3.4)}
      {draw(244, 92, 6, 0.56, bulb, 3.2)}
      {draw(348, 60, 38, 0.66, pencil, 3.2)}
      {draw(76, 252, 12, 0.72, closedBook, 3.4)}
      {draw(184, 212, -8, 0.72, glasses, 3.2)}
      {draw(84, 372, -18, 0.8, tiles, 3.4)}
      {draw(178, 336, -14, 0.82, scissors, 3.2)}
      {draw(230, 432, 8, 0.72, molecule, 3.2)}
      {draw(672, 92, 12, 0.76, closedBook, 3.4)}
      {draw(790, 110, 10, 0.84, cap, 3.4)}
      {draw(842, 244, 8, 0.56, bulb, 3.2)}
      {draw(748, 318, 34, 0.56, pencil, 3.2)}
      {draw(850, 348, 14, 0.8, tiles, 3.4)}
      {draw(780, 432, 10, 0.72, openBook, 3.4)}
      <path fill="none" stroke={gold} strokeWidth="3.4" strokeLinecap="round" d="M584 58V82M572 70H596M704 180V204M692 192H716M300 172V190M291 181H309M660 296V314M651 305H669" />
      <path fill="none" stroke={chalk} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" d="M620 462L690 424M676 422L692 423L684 437M636 470C644 460 650 474 658 464C664 456 670 470 678 460M742 218L782 200M752 196L762 206M762 194L752 208" />
    </>
  );
}

const colors = (board: string, card: string, metal = "#e0b663"): PrintColors => ({
  board, page: board, swatch: board, stripe: metal, "board-glow": mix(board, "#ffffff", 0.12), card, glow: mix(card, "#ffffff", 0.13), chalk: mix(board, "#ffffff", 0.5), name: metal, "card-ink": "#ffffff", "card-muted": metal,
});

export const print: SectorDefinition["print"] = {
  ...bandCard, text: { ...bandCard.text, width: 540 }, Art, label: "Eğitim Sektörü",
  colors: {
    tahta: colors("#1b4744", "#16325a"), lacivert: colors("#163a7d", "#122e63"),
    bordo: colors("#6b1a2d", "#541423"), siyah: colors("#26292b", "#1c1f21"),
  },
};
