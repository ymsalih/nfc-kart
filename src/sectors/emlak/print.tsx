import { plateCard } from "../print/style";
import { ground, sheen } from "../print/shapes";
import type { ColorOf, PrintColors, PrintSide, SectorDefinition } from "../types";

const GOLD = "url(#altin)";

/** Çatı, bacalı ev ve arkasında yükselen iki bina. */
export function skyline(glow: string) {
  return (
    <>
      <path fill={GOLD} d="M426 126L470 96V226L426 188Z" />
      <path fill="none" stroke={GOLD} strokeWidth="6.5" strokeLinejoin="round" d="M470 99L514 128V262M488 238V178L514 160L551 186V262H604L612 254" />
      {/* Evin çatısı binanın önündedir. */}
      <path fill="none" stroke={glow} strokeWidth="22" strokeLinejoin="round" d="M340 262L416 188L496 262" />
      <path fill="none" stroke={GOLD} strokeWidth="10" strokeLinejoin="round" d="M306 262H340L416 188L498 266" />
      <path fill={GOLD} d="M362 196H378V216L362 231ZM392 176L416 153L424 161L399 185Z" />
      <path fill={GOLD} d="M402 226h13v13h-13zM418 226h13v13h-13zM402 242h13v13h-13zM418 242h13v13h-13z" />
    </>
  );
}

function key(card: string) {
  return (
    <>
      <circle cx="816" cy="372" r="34" fill="none" stroke={GOLD} strokeWidth="5" />
      <g transform="translate(772 410) rotate(45)">
        <path fill={GOLD} d="M-13 38H13V60H22V72H13V84H24V98H13V108H20V122H13V134L0 146L-13 134Z" />
        <path stroke={card} strokeOpacity="0.45" strokeWidth="3" d="M-3 48V134" />
      </g>
      <circle cx="772" cy="410" r="45" fill={GOLD} />
      <circle cx="787" cy="395" r="12" fill={card} />
    </>
  );
}

/** Mimari çizim: solda evin cephesi, sağda kat planı. */
export const HOUSE =
  "M0 430H330M0 420H330M54 420V250H78V286M44 352L160 262L292 372L282 382L160 276L54 362ZM70 344V420M262 362V420M96 322H182V400H96ZM139 322V400M102 328H133V394H102ZM145 328H176V394H145Z" +
  "M204 344H262V372H204ZM233 344V372M204 358H262M60 222H190M60 214V256M190 214V262M44 222H60M190 222H206M300 240V470M292 372H330M320 290V430M312 290H328" +
  "M70 430V600M150 430V600M90 452H130V600M90 500H130M20 452H54V520H20ZM37 452V520M170 452H232V540H170ZM201 452V540M170 496H232M0 552H236M0 560H236";
export const PLAN =
  "M612 58V290H700V270M612 58H700V150M604 50V298H708V270M604 50H708V150M612 160H660M612 168H650M700 190V230M708 190V230M620 66H650V96H620ZM660 66H692V80H660ZM620 176H664V230H620ZM620 190H664M672 240H692V262H672Z" +
  "M700 150C724 150 736 166 736 186M660 168C660 190 676 200 696 200M708 58H748M708 66H748M748 0V150H916M756 0V142H916M756 60H820M756 68H812M830 0V60M838 0V68M838 68H916M770 80H804V120H770ZM850 80H900V104H850ZM868 104V128H886V104" +
  "M748 170V300H856V170M756 178V292H848V178M748 170H790M820 170H916M820 178H916M790 170C790 196 806 206 820 206M770 230H806V280H770ZM816 240H840V280H816ZM708 230H748M708 238H748M700 290V340H756V300M708 298V332H748" +
  "M560 50V300M552 58H568M552 290H568M604 20H916M612 12V28M748 12V28M604 370H870M612 362V378M856 362V378M870 300V430M862 300H878M862 400H878";

/** İşletme sahibinin 2 numaralı kart tasarımı: ön yüzde evler ve anahtar, arka yüzde mimari çizim. */
function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const card = color("card");
  return (
    <>
      <defs>{sheen("altin", color("metal"))}</defs>
      {ground(color("glow"), card)}
      {side === "front" ? (
        <>
          <rect x="60" y="60" width="796" height="480" rx="17" fill="none" stroke={GOLD} strokeWidth="4" />
          {skyline(color("glow"))}
          {key(card)}
        </>
      ) : (
        <path fill="none" stroke="#ffffff" strokeOpacity="0.27" strokeWidth="2" d={HOUSE + PLAN} />
      )}
    </>
  );
}

const colors = (card: string, glow: string): PrintColors => ({
  card, glow, metal: "#c9a25e", name: "#cfa968", "card-ink": "#ffffff", "card-muted": "#d3b47c", plate: "#b8924f",
});

export const print: SectorDefinition["print"] = {
  ...plateCard, Art, label: "Emlak Sektörü",
  colors: {
    lacivert: colors("#0f2a50", "#173c6e"), zeytin: colors("#34420f", "#455712"),
    bordo: colors("#5e1023", "#7d1a33"), antrasit: colors("#2c2d30", "#444549"),
  },
};
