import type { NameStyle, SectorDefinition } from "../types";

/** İşletme sahibinin görsellerindeki kartların ortak yazı yeri: üstte simge, ortada ad, altında çerçeveli karekod. */
export const plateCard = {
  hasBand: false,
  nameStyle: { stretch: "100%", weight: 650, tracking: "-0.02em", glyph: 0.64 } satisfies NameStyle,
  text: { width: 490, name: [286, 62], title: [364, 29], tap: [452, 28] },
  qr: { top: 112, module: 15, hasPlate: true },
} satisfies Omit<NonNullable<SectorDefinition["print"]>, "Art" | "label">;
