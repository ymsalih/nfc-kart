import { jewel } from "../kuyumcu/theme";
import { mix } from "../palette";
import type { Palette } from "../types";

const [GOLD, ENGRAVED] = ["#d9ab3e", "#2a1905"];

/** İlk renkte kartın kendisi altındır, yazı ve yüzük üstüne kazınmış gibi koyudur. Diğerlerinde çizim altındır. */
export const palettes: [Palette, ...Palette[]] = [
  jewel("altin", "Altın", GOLD, ENGRAVED, ENGRAVED),
  jewel("siyah", "Siyah ve altın", "#0a0a0a", "#dcae42"),
  jewel("zumrut", "Zümrüt ve altın", "#073f2e", "#e6bc50"),
  jewel("yakut", "Yakut ve altın", "#5e0c24", "#eabf58"),
];

/** Çizimin renkleri. `gold`: bilezik ve para, `shade`: aralarındaki gölge, `gem`: taşın parıltısı. */
export const colors = Object.fromEntries(palettes.map(({ id, variables: { card, metal } }) => {
  const isGold = card === GOLD;
  const gold = isGold ? "#e2b548" : metal!;
  return [id, {
    gold, shade: isGold ? "#7d530f" : mix(gold, "#1a0f00", 0.62), gem: isGold ? "#fffaf0" : mix(gold, "#ffffff", 0.7),
    tint: gold, plate: isGold ? ENGRAVED : mix(gold, "#3a2400", 0.42),
    ...(isGold && { swatch: gold, stripe: ENGRAVED }),
  }];
}));

/** Kart altın mı: zemin düz renk yerine parlak metal çizilir. */
export const isGoldCard = (card: string) => card === GOLD;

/** Altın yaprağın köşeden köşeye ışığı: [yer, renk]. */
export const SHINE = [[0, "#c08f2c"], [0.18, "#dcb046"], [0.36, "#f7e2a0"], [0.5, "#dfb44b"], [0.68, "#c99a33"], [0.86, "#f0d585"], [1, "#c4932e"]] as const;
