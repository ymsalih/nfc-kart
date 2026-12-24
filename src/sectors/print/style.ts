import type { NameStyle, SectorDefinition } from "../types";

type Shared = Omit<NonNullable<SectorDefinition["print"]>, "Art" | "label">;

/** İşletme sahibinin görsellerindeki kartların ortak yazı yeri: üstte simge, ortada ad, altında çerçeveli karekod. */
export const plateCard = {
  hasBand: false,
  nameStyle: { stretch: "100%", weight: 650, tracking: "-0.02em", glyph: 0.64 } satisfies NameStyle,
  text: { width: 490, name: [286, 62], title: [364, 29], tap: [452, 28] },
  qr: { top: 112, module: 15, hasPlate: true },
} satisfies Shared;

/** Altta renkli şeridi, karekodun çevresinde çizgisi olan kartlar. */
export const bandCard = {
  nameStyle: plateCard.nameStyle,
  /** Kenar süsleri yazıdan uzak: "Uzm. Dr." ile başlayan ad da tek satıra sığar. */
  text: { ...plateCard.text, width: 650 },
  qr: { top: 96, module: 14 },
} satisfies Shared;
